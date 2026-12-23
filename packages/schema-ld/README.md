# schema-ld

Typed JSON-LD builders for UAE client sites, English and Arabic, and
our own validator. Types come from google/schema-dts (Apache-2.0, see
`NOTICE`); the builders and the validator are our own code.

## Builders (`src/builders.ts`)

`service`, `organization`, `localBusiness` (kinds: LocalBusiness, Restaurant,
Dentist, BeautySalon, RealEstateAgent, LegalService, Store,
AutoRepair), `product`, `offer`, `faqPage`, `article`, `event`,
`breadcrumbs`, `graph` (several nodes in one block) and `toScript`
(a script tag; `<` is escaped).

- Text fields take a string or `{ en, ar }`. `lang` is `"en"`, `"ar"`
  or `"both"`; `"both"` writes language-tagged values.
- UAE address (`src/place.ts`): `emirate` is one of the seven;
  country is always `AE`; the area goes in `addressLocality`. The
  UAE has no postcode system, so `postalCode` is optional.
- Opening hours: `{ days, opens, closes }` blocks as 24-hour times,
  so a Friday or weekend split is two blocks.
- Offers default to AED. Prices are written as strings, as the
  vocabulary expects.

## Filed facts (`src/business.ts`)

`factFaults` names every filed field that is empty or wrong;
`businessNode`, `serviceNode` and `productNode` turn what a client
filed (place, hours, booked service, shop products with price and
stock) into nodes. Nothing that was not filed is said.

## Validator (`src/validate.ts`, `src/rules.ts`)

`validate(json)` walks one block or an `@graph` and returns
`{ ok, findings }`. A finding has `id` (`level.Type.property`),
`level`, `type`, `property`, `path` and `message`.

- `required`: the property the search engines need for that rich
  result. `ok` is false while any is open.
- `format`: a wrong shape (dates not ISO 8601, times, currency, price,
  absolute addresses, phone with country code, UAE emirate).
- `recommended`: worth adding, never blocks `ok`.

The rules are written in our own words from how the search engines
describe each result type. They are a pre-flight list, not a promise
that a page will get a rich result, and the engines change what they
show. Nothing here claims compliance or acceptance by any search
engine.

## Checks

`pnpm --filter @payroll/marketing-schema-ld typecheck` and `test`.
Tests use fixtures only (`tests/fixtures.ts`); nothing is fetched.
