// The app lives under its base path (`/marketing` unless told
// otherwise; the value is read when the app is built). The two
// addresses a host or a person tries first, `/` and `/health`, sit
// outside it and used to answer 404. Now each goes to the app's own
// address (a redirect: Next refuses a rewrite out of the base path).
type Redirect = { source: string; destination: string;
  permanent: false; basePath: false };

export const rootRedirects = (base: string): Redirect[] => base === ""
  ? [] : ["/", "/health"].map((source) => ({ source,
    destination: source === "/" ? base : `${base}${source}`,
    permanent: false as const, basePath: false as const }));
