import {json} from '@shopify/remix-oxygen';
import {useLoaderData} from '@remix-run/react';
import {getSeoMeta, CacheShort} from '@shopify/hydrogen';
import invariant from 'tiny-invariant';

import {routeHeaders, CACHE_SHORT} from '~/data/cache';
import {seoPayload} from '~/lib/seo.server';

export const headers = routeHeaders;

/**
 * @param {LoaderFunctionArgs}
 */
export async function loader({request, params, context}) {
  invariant(params.pageHandle, 'Missing page handle');

  const {page} = await context.storefront.query(PAGE_QUERY, {
    // Short cache: admin page edits go live within ~1 minute.
    cache: CacheShort(),
    variables: {
      handle: params.pageHandle,
      language: context.storefront.i18n.language,
    },
  });

  if (!page) {
    throw new Response(null, {status: 404});
  }

  const seo = seoPayload.page({page, url: request.url});

  return json({page, seo}, {headers: {'Cache-Control': CACHE_SHORT}});
}

/**
 * @param {Class<loader>>}
 */
export const meta = ({matches}) => {
  return getSeoMeta(...matches.map((match) => match.data.seo));
};

export default function Page() {
  /** @type {LoaderReturnData} */
  const {page} = useLoaderData();

  return (
    <div className="mx-auto w-full max-w-[920px] px-4 py-10 md:py-14">
      <h1 className="text-center font-sans text-3xl font-extrabold tracking-tight text-primary md:text-4xl">
        {page.title}
      </h1>
      <div className="mt-3 flex justify-center">
        <span className="h-1 w-12 rounded-full bg-[#e4002b]" />
      </div>
      <div
        dangerouslySetInnerHTML={{__html: page.body}}
        className="policy-prose mt-10"
      />
    </div>
  );
}

const PAGE_QUERY = `#graphql
  query PageDetails($language: LanguageCode, $handle: String!)
  @inContext(language: $language) {
    page(handle: $handle) {
      id
      title
      body
      seo {
        description
        title
      }
    }
  }
`;

/** @typedef {import('@shopify/remix-oxygen').MetaArgs} MetaArgs */
/** @typedef {import('@shopify/remix-oxygen').LoaderFunctionArgs} LoaderFunctionArgs */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
