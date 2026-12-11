// The GraphQL this package sends. Field names are from the Storefront
// API reference of 2026-10, read 2026-12-11 (shopify.dev/docs/api/
// storefront/latest: products, product, collections, collection,
// search, Cart, CartCost, CartInput, CartLineInput, Localization,
// PaymentSettings). Product tags need a token, so they are asked for
// only when one is held. Pages are small on purpose: a page is at most
// `MAX_PAGE` items so a call stays well under the complexity limit.
import { DIRECTIVE, IN_CONTEXT } from "./market";

export const MAX_PAGE = 50;
const M = "amount currencyCode";
const PAGE = "pageInfo { hasNextPage endCursor }";
const PAGED = "$first: Int!, $after: String";

/** An operation whose first variables are always the market's. */
const op = (kind: "query" | "mutation", name: string, vars: string,
  body: string, fragment = "") => `${kind} ${name}(${IN_CONTEXT}`
  + `${vars ? `, ${vars}` : ""}) ${DIRECTIVE} { ${body} } ${fragment}`;

export const productFragment = (tags: boolean) => `
  fragment P on Product {
    id handle title availableForSale productType ${tags ? "tags" : ""}
    featuredImage { url altText width height }
    priceRange { minVariantPrice { ${M} } maxVariantPrice { ${M} } }
    variants(first: 25) { nodes { id title availableForSale
      price { ${M} } compareAtPrice { ${M} }
      selectedOptions { name value } } }
  }`;

export const PRODUCTS = (tags: boolean) => op("query", "Products",
  `${PAGED}, $query: String`, `products(first: $first, after: $after,
    query: $query) { nodes { ...P } ${PAGE} }`, productFragment(tags));

export const PRODUCT = (tags: boolean) => op("query", "Product",
  "$handle: String!", "product(handle: $handle) { ...P descriptionHtml }",
  productFragment(tags));

export const COLLECTIONS = op("query", "Collections", PAGED,
  `collections(first: $first, after: $after) { nodes { id handle title
    description image { url altText } } ${PAGE} }`);

export const COLLECTION = (tags: boolean) => op("query", "Collection",
  `$handle: String!, ${PAGED}`, `collection(handle: $handle) { id handle
    title description products(first: $first, after: $after) {
    nodes { ...P } ${PAGE} } }`, productFragment(tags));

export const SEARCH = (tags: boolean) => op("query", "Search",
  `$term: String!, ${PAGED}`, `search(query: $term, first: $first,
    after: $after, types: [PRODUCT]) { totalCount
    nodes { ... on Product { ...P } } ${PAGE} }`, productFragment(tags));

const CART_FRAGMENT = `
  fragment C on Cart { id checkoutUrl totalQuantity
    cost { subtotalAmount { ${M} } totalAmount { ${M} }
      checkoutChargeAmount { ${M} } }
    lines(first: 100) { nodes { id quantity
      cost { totalAmount { ${M} } }
      merchandise { ... on ProductVariant { id title
        product { handle title } } } } } }`;
const ERRORS = "userErrors { code field message }";

const cartOp = (name: string, vars: string, call: string) =>
  op("mutation", name, vars, `${call} { cart { ...C } ${ERRORS} }`,
    CART_FRAGMENT);

export const CART_CREATE = cartOp("CartCreate", "$input: CartInput!",
  "cartCreate(input: $input)");
export const CART_ADD = cartOp("CartAdd",
  "$cartId: ID!, $lines: [CartLineInput!]!",
  "cartLinesAdd(cartId: $cartId, lines: $lines)");
export const CART_UPDATE = cartOp("CartUpdate",
  "$cartId: ID!, $lines: [CartLineUpdateInput!]!",
  "cartLinesUpdate(cartId: $cartId, lines: $lines)");
export const CART_REMOVE = cartOp("CartRemove",
  "$cartId: ID!, $lineIds: [ID!]!",
  "cartLinesRemove(cartId: $cartId, lineIds: $lineIds)");
export const CART_GET = op("query", "CartGet", "$cartId: ID!",
  "cart(id: $cartId) { ...C }", CART_FRAGMENT);

export const SETUP = op("query", "Setup", "", `
  shop { name primaryDomain { host url }
    paymentSettings { currencyCode countryCode
      enabledPresentmentCurrencies } }
  localization { country { isoCode currency { isoCode } }
    language { isoCode }
    availableCountries { isoCode currency { isoCode }
      availableLanguages { isoCode } } }`);
