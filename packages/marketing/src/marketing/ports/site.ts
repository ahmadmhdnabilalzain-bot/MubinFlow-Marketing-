// Site: sees a page of the client's own site as a person would, and
// measures it. The real form is the browser package; the off form
// refuses with `not-connected`.
import type {
  MarketingSiteOutput, MarketingSiteView,
} from "@payroll/contract";
import type { MarketingAnswer } from "./common";

/** Why Site refused. `site-refused` carries the browser package's own
 * words about an address, as data. */
export type MarketingSiteCode =
  | "not-connected" | "invalid-input" | "site-refused" | "failed";

/** One look: the address, the view, and what the client's own site
 * and links are, so that no step of the look leaves them. */
export type MarketingSiteRequest = {
  address: string; view: MarketingSiteView;
  /** Hosts a redirect or a request may reach: the own site's. */
  allowed: readonly string[];
};

type R<T extends object> = Promise<MarketingAnswer<T, MarketingSiteCode>>;

/** The site viewer. */
export interface MarketingSite {
  /** Looks at one page: pictures stored through Files, by reference,
   * and the facts measured in it. Nothing is typed into the page. */
  look(client: string, request: MarketingSiteRequest):
  R<{ looked: MarketingSiteOutput }>;
}
