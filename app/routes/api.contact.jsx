import {json} from '@shopify/remix-oxygen';

/**
 * Contact form endpoint (POST /api/contact).
 *
 * Shopify's classic `/contact` form endpoint answers 403 for headless stores
 * (verified), so each message is stored on a Shopify Customer record through
 * the Storefront API — same primitive as /api/newsletter. Submissions show up
 * in admin → Clientes, tagged `contact`, with the purchase channel, order
 * number and product model in the customer note.
 */
const CONTACT_CREATE = `#graphql
  mutation contactCreate($input: CustomerCreateInput!) {
    customerCreate(input: $input) {
      customer {
        id
        email
      }
      customerUserErrors {
        code
        message
      }
    }
  }
`;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function randomPassword() {
  const bytes = new Uint8Array(18);
  crypto.getRandomValues(bytes);
  return `Ct-${Array.from(bytes, (b) => b.toString(36)).join('').slice(0, 24)}-9a`;
}

/** @param {import('@shopify/remix-oxygen').ActionFunctionArgs} args */
export async function action({request, context}) {
  if (request.method !== 'POST') {
    return json({ok: false, error: 'method_not_allowed'}, {status: 405});
  }

  const form = await request.formData();

  // Honeypot: bots fill every field they see.
  if (form.get('company')) {
    return json({ok: true});
  }

  const firstName = String(form.get('firstName') ?? '').trim().slice(0, 60);
  const lastName = String(form.get('lastName') ?? '').trim().slice(0, 60);
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const channel = String(form.get('channel') ?? '').trim().slice(0, 80);
  const order = String(form.get('order') ?? '').trim().slice(0, 80);
  const model = String(form.get('model') ?? '').trim().slice(0, 80);
  const message = String(form.get('message') ?? '').trim().slice(0, 4000);

  if (!firstName || !EMAIL_RE.test(email) || !message) {
    return json({ok: false, error: 'invalid_input'}, {status: 400});
  }

  // Customer note (visible in admin → Clientes) carries the structured bits.
  const note = [
    `Canal de compra: ${channel || '—'}`,
    `Pedido: ${order || '—'}`,
    `Modelo: ${model || '—'}`,
    '',
    message,
  ]
    .join('\n')
    .slice(0, 4900); // stay under the 5000-char customer note limit

  let result;
  try {
    result = await context.storefront.mutate(CONTACT_CREATE, {
      variables: {
        input: {
          firstName,
          lastName: lastName || undefined,
          email,
          note,
          tags: ['contact'],
          password: randomPassword(),
        },
      },
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[Contact] create failed', error);
    return json({ok: false, error: 'server_error'}, {status: 500});
  }

  const errors = result?.customerCreate?.customerUserErrors ?? [];
  if (result?.customerCreate?.customer) {
    return json({ok: true});
  }

  const taken = errors.some(
    (error) => error.code === 'TAKEN' || /already/i.test(error.message ?? ''),
  );

  if (taken) {
    // The address already has an account, so a second create would lose the
    // message — surface it instead of pretending it was delivered.
    return json(
      {
        ok: false,
        error: 'email_taken',
      },
      {status: 400},
    );
  }

  // eslint-disable-next-line no-console
  console.error('[Contact] customerCreate errors', errors);

  return json({ok: false, error: 'submit_failed'}, {status: 400});
}
