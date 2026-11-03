import {useFetcher} from '@remix-run/react';

const PAGE_TITLE = 'Fale Conosco';
const PAGE_DESCRIPTION =
  'Suporte técnico, dúvidas sobre pedidos, garantia e parcerias — a equipe HOTWAV Brasil está pronta para ajudar.';

export const meta = () => [
  {title: `${PAGE_TITLE} | HOTWAV Brasil`},
  {name: 'description', content: PAGE_DESCRIPTION},
];

/** Where the customer says the device was bought. */
const PURCHASE_CHANNELS = [
  'Site oficial HOTWAV (hotwav.com)',
  'Amazon',
  'Mercado Livre',
  'Shopee',
  'AliExpress',
  'Temu',
  'Magalu',
  'Outro canal',
];

/** Models currently sold in the BR store (plus the fallback). */
const PRODUCT_MODELS = [
  'Cyber 17',
  'Cyber 18',
  'Hyper 8E',
  'Note 17 Max',
  'A17 Pro Max',
  'A18 Pro Max',
  'A26 Ultra',
  'X26 Ultra',
  'X100 SE',
  'X100 GT',
  'X100 Mecha',
  'T8',
  'W11 Pro',
  'Pad 13 Pro',
  'Pad 15 Pro',
  'Pad 17 Pro',
  'R11 Pro',
  'Outro modelo',
];

const ADDRESS_LINE = 'Av. da Liberdade, 1000 – Liberdade, São Paulo-SP, 01502-001';
const ADDRESS_MAPS_URL =
  'https://www.google.com/maps/place/Av.+da+Liberdade,+1000+-+Liberdade,+S%C3%A3o+Paulo+-+SP,+01502-001%E5%B7%B4%E8%A5%BF/@';

const SOCIALS = [
  {name: 'Facebook', href: 'https://www.facebook.com/HOTWAV.OFFICIAL/'},
  {name: 'Instagram', href: 'https://www.instagram.com/hotwav_official/'},
  {name: 'YouTube', href: 'https://www.youtube.com/c/HOTWAVOfficial'},
  {name: 'TikTok', href: 'https://www.tiktok.com/@hotwav_official'},
];

export default function ContactPage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] px-6 py-10 md:px-10 md:py-14">
      {/* Header */}
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#e4002b]">
          Atendimento HOTWAV
        </p>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-neutral-900 md:text-4xl">
          {PAGE_TITLE}
        </h1>
        <div className="mt-4 flex justify-center">
          <span className="h-1 w-12 rounded-full bg-[#e4002b]" />
        </div>
        <p className="mt-4 text-[15px] leading-relaxed text-neutral-500">
          {PAGE_DESCRIPTION}
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        {/* Left: info cards */}
        <div className="grid content-start gap-4">
          <InfoCard icon={<IconClock />}>
            <InfoTitle>Horário de atendimento</InfoTitle>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">
              Segunda a sexta, das 10h às 18h (UTC+8). Fora desse horário a
              resposta pode demorar um pouco mais.
            </p>
          </InfoCard>

          <InfoCard icon={<IconPin />}>
            <InfoTitle>Nosso endereço</InfoTitle>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">
              {ADDRESS_LINE}
            </p>
            <a
              href={ADDRESS_MAPS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-[#e4002b] transition-opacity hover:opacity-75"
            >
              Ver no Google Maps
              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 fill-none stroke-current stroke-2" aria-hidden="true">
                <path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </InfoCard>

          <InfoCard icon={<IconChat />}>
            <InfoTitle>Redes sociais</InfoTitle>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-500">
              Também respondemos por lá:
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SOCIALS.map(({name, href}) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-full border border-neutral-200 px-4 py-1.5 text-[13px] font-medium text-neutral-700 transition-colors hover:border-[#e4002b] hover:text-[#e4002b]"
                >
                  {name}
                </a>
              ))}
            </div>
          </InfoCard>
        </div>

        {/* Right: form */}
        <ContactForm />
      </div>
    </div>
  );
}

/* ---------- building blocks ---------- */

function InfoCard({icon, children}) {
  return (
    <div className="flex gap-4 rounded-3xl border border-neutral-100 bg-white p-6 shadow-[0_10px_30px_-18px_rgba(0,0,0,0.18)]">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#e4002b]/10 text-[#e4002b]">
        {icon}
      </span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

function InfoTitle({children}) {
  return <h2 className="text-[15px] font-bold text-neutral-900">{children}</h2>;
}

const inputClasses =
  'w-full rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 text-sm text-white placeholder:text-white/35 transition-colors focus:border-[#e4002b] focus:outline-none focus:ring-2 focus:ring-[#e4002b]/30';

function ContactForm() {
  const fetcher = useFetcher();
  const submitting = fetcher.state !== 'idle';
  const ok = fetcher.data?.ok === true;
  const errorCode = fetcher.data?.ok === false ? fetcher.data.error : null;

  return (
    <div className="rounded-3xl bg-[#0e0e11] p-6 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.45)] md:p-8">
      {ok ? (
        <div className="flex h-full min-h-[420px] flex-col items-center justify-center text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400 text-[#0e0e11]">
            <svg viewBox="0 0 24 24" className="h-7 w-7 fill-none stroke-current stroke-[3]" aria-hidden="true">
              <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h2 className="mt-5 text-xl font-extrabold text-white">
            Mensagem enviada!
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/60">
            Recebemos o seu contato e responderemos no e-mail informado. Obrigado
            por falar com a HOTWAV.
          </p>
        </div>
      ) : (
        <fetcher.Form method="post" action="/api/contact" className="grid gap-4">
          <h2 className="text-lg font-extrabold text-white">
            Formulário de atendimento
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Nome *" htmlFor="contact-first-name">
              <input
                id="contact-first-name"
                name="firstName"
                required
                autoComplete="given-name"
                placeholder="Seu nome"
                className={inputClasses}
              />
            </Field>
            <Field label="Sobrenome" htmlFor="contact-last-name">
              <input
                id="contact-last-name"
                name="lastName"
                autoComplete="family-name"
                placeholder="Seu sobrenome"
                className={inputClasses}
              />
            </Field>
          </div>

          <Field label="E-mail *" htmlFor="contact-email">
            <input
              id="contact-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="voce@exemplo.com"
              className={inputClasses}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Onde você comprou? *" htmlFor="contact-channel">
              <select id="contact-channel" name="channel" required defaultValue="" className={inputClasses}>
                <option value="" disabled className="bg-[#0e0e11]">
                  Selecione…
                </option>
                {PURCHASE_CHANNELS.map((channel) => (
                  <option key={channel} value={channel} className="bg-[#0e0e11]">
                    {channel}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Modelo do produto *" htmlFor="contact-model">
              <select id="contact-model" name="model" required defaultValue="" className={inputClasses}>
                <option value="" disabled className="bg-[#0e0e11]">
                  Selecione…
                </option>
                {PRODUCT_MODELS.map((model) => (
                  <option key={model} value={model} className="bg-[#0e0e11]">
                    {model}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Número do pedido" htmlFor="contact-order">
            <input
              id="contact-order"
              name="order"
              placeholder="Ex.: #1001"
              className={inputClasses}
            />
          </Field>

          <Field label="Mensagem *" htmlFor="contact-message">
            <textarea
              id="contact-message"
              name="message"
              required
              rows={5}
              placeholder="Descreva sua dúvida ou problema com o máximo de detalhes…"
              className={`${inputClasses} resize-y`}
            />
          </Field>

          {/* Honeypot — hidden from humans, bots fill it. */}
          <input
            type="text"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="hidden"
          />

          {errorCode && (
            <p aria-live="polite" className="rounded-xl border border-[#ff3b52]/30 bg-[#ff3b52]/10 px-4 py-3 text-sm text-[#ff8a96]">
              {errorCode === 'email_taken'
                ? 'Este e-mail já possui cadastro em nossa loja, então não registramos a mensagem. Fale com a gente pelo Instagram ou Facebook (@hotwav_official) que responderemos rapidinho.'
                : 'Não foi possível enviar agora. Verifique os campos e tente novamente.'}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 h-12 rounded-full bg-[#e4002b] px-8 text-sm font-bold text-white transition hover:bg-[#c50024] active:scale-[0.98] disabled:cursor-wait disabled:opacity-70"
          >
            {submitting ? 'Enviando…' : 'Enviar mensagem'}
          </button>
          <p className="text-xs text-white/40">
            Sua mensagem é registrada na nossa central de atendimento e
            respondida pelo e-mail informado.
          </p>
        </fetcher.Form>
      )}
    </div>
  );
}

function Field({label, htmlFor, children}) {
  return (
    <label htmlFor={htmlFor} className="grid gap-1.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-white/55">
        {label}
      </span>
      {children}
    </label>
  );
}

/* ---------- icons ---------- */

function IconClock() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-[1.8]" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconPin() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-[1.8]" aria-hidden="true">
      <path d="M12 21s-6.5-5.2-6.5-10a6.5 6.5 0 0 1 13 0c0 4.8-6.5 10-6.5 10Z" strokeLinejoin="round" />
      <circle cx="12" cy="10.5" r="2.4" />
    </svg>
  );
}

function IconChat() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current stroke-[1.8]" aria-hidden="true">
      <path
        d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12Z"
        strokeLinejoin="round"
      />
      <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" strokeLinecap="round" strokeWidth="2.4" />
    </svg>
  );
}
