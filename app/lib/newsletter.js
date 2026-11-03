import {MEDIA_FRAGMENT} from '~/data/fragments';

/**
 * Homepage newsletter block, driven by a **Metaobject** of type `newsletter`
 * so the image (and where it links to) can be swapped from the Shopify admin:
 *
 *   - image          (file)             — left-side image, required
 *   - link           (url)              — where the image links to
 *   - alt            (single line text) — image alt text
 *   - image_position (single line text) — CSS object-position, e.g. "36% 40%"
 *
 * All other copy (title, description, form labels…) keeps the built-in
 * Portuguese defaults in `NewsletterSection` and is intentionally not
 * editable here. Only the first published entry with an image is used; when
 * there is none the section falls back to those built-in defaults.
 */
export const NEWSLETTER_QUERY = `#graphql
  query homepageNewsletter($country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    metaobjects(type: "newsletter", first: 1) {
      nodes {
        id
        handle
        fields {
          key
          value
          reference {
            ...Media
          }
        }
      }
    }
  }
  ${MEDIA_FRAGMENT}
`;

function textOf(field) {
  const value = field?.value;
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
}

/**
 * @param {Array<any>} [nodes] metaobject nodes from `NEWSLETTER_QUERY`
 * @returns {{image: string, link?: string, alt?: string,
 *   imagePosition?: string} | null}
 */
export function mapNewsletter(nodes = []) {
  for (const node of nodes || []) {
    /** @type {Record<string, any>} */
    const fields = {};
    for (const field of node?.fields ?? []) {
      if (field?.key) fields[field.key] = field;
    }

    const media = fields.image?.reference;
    const image = media?.image?.url || media?.previewImage?.url;
    if (!image) continue;

    return {
      image,
      link: textOf(fields.link),
      alt: textOf(fields.alt),
      imagePosition: textOf(fields.image_position),
    };
  }

  return null;
}
