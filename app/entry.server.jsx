import {RemixServer} from '@remix-run/react';
import isbot from 'isbot';
import {renderToReadableStream} from 'react-dom/server';
import {createContentSecurityPolicy} from '@shopify/hydrogen';

/**
 * @param {Request} request
 * @param {number} responseStatusCode
 * @param {Headers} responseHeaders
 * @param {EntryContext} remixContext
 * @param {AppLoadContext} context
 */
export default async function handleRequest(
  request,
  responseStatusCode,
  responseHeaders,
  remixContext,
  context,
) {
  const {nonce, header, NonceProvider} = createContentSecurityPolicy({
    shop: {
      checkoutDomain: context.env.PUBLIC_CHECKOUT_DOMAIN,
      storeDomain: context.env.PUBLIC_STORE_DOMAIN,
    },
    scriptSrc: [
      'self',
      'https://cdn.shopify.com',
      'https://shopify.com',
      'https://www.google-analytics.com',
      'https://www.googletagmanager.com',
      ...(process.env.NODE_ENV !== 'production' ? ['http://localhost:*'] : []),
    ],
    // Product landing pages may embed YouTube / Vimeo videos.
    frameSrc: [
      'self',
      'https://www.youtube.com',
      'https://www.youtube-nocookie.com',
      'https://player.vimeo.com',
    ],
    // Landing pages are harvested from the main site (hotwav.com), whose images
    // are served from its own domain (e.g. https://www.hotwav.com/cdn/shop/files/…)
    // instead of cdn.shopify.com — without these the browser blocks every image.
    imgSrc: [
      'self',
      'data:',
      'blob:',
      'https://cdn.shopify.com',
      'https://shopify.com',
      'https://hotwav.com',
      'https://*.hotwav.com',
      'https://hotwav-br.com',
      'https://*.hotwav-br.com',
      'https://kkvfbd-ny.myshopify.com',
      'https://*.myshopify.com',
    ],
    // Shopify-hosted videos (Content -> Files) are served from the store's
    // primary domain (hotwav-br.com), not cdn.shopify.com. Videos embedded in
    // landing pages may also live on the main site's domain.
    mediaSrc: [
      'self',
      'https://cdn.shopify.com',
      'https://hotwav.com',
      'https://*.hotwav.com',
      'https://hotwav-br.com',
      'https://*.hotwav-br.com',
      'https://kkvfbd-ny.myshopify.com',
      'https://*.myshopify.com',
    ],
  });

  const body = await renderToReadableStream(
    <NonceProvider>
      <RemixServer context={remixContext} url={request.url} />
    </NonceProvider>,
    {
      nonce,
      signal: request.signal,
      onError(error) {
        // eslint-disable-next-line no-console
        console.error(error);
        responseStatusCode = 500;
      },
    },
  );

  if (isbot(request.headers.get('user-agent'))) {
    await body.allReady;
  }

  responseHeaders.set('Content-Type', 'text/html');
  responseHeaders.set('Content-Security-Policy', header);
  return new Response(body, {
    headers: responseHeaders,
    status: responseStatusCode,
  });
}

/** @typedef {import('@shopify/remix-oxygen').AppLoadContext} AppLoadContext */
/** @typedef {import('@shopify/remix-oxygen').EntryContext} EntryContext */
