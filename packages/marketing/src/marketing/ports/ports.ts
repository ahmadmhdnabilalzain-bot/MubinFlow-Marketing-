// The seventeen ports together: what a service is built over.
import type { MarketingVisualEvidence } from "@payroll/contract";
import type { MarketingAudit } from "./audit";
import type { MarketingClock } from "./clock";
import type { MarketingConnector } from "./connector";
import type { MarketingFilmPort } from "./film";
import type { MarketingFiles } from "./files";
import type { MarketingFinance } from "./finance";
import type { MarketingIdentity } from "./identity";
import type { MarketingMedia } from "./media";
import type { MarketingNotify } from "./notify";
import type { MarketingPayments } from "./payments";
import type { MarketingPeople } from "./people";
import type { MarketingPublicFigures } from "./public";
import type { MarketingRates } from "./rates";
import type { MarketingRunner } from "./runner";
import type { MarketingSecrets } from "./secrets";
import type { MarketingSite } from "./site";
import type { MarketingStore } from "./store";
import type { MarketingViewer } from "./viewer";

/** Every port the core reaches the outside through. */
export type MarketingPorts = {
  store: MarketingStore; identity: MarketingIdentity;
  audit: MarketingAudit; files: MarketingFiles;
  secrets: MarketingSecrets; notify: MarketingNotify;
  clock: MarketingClock; rates: MarketingRates;
  payments: MarketingPayments; finance: MarketingFinance;
  people: MarketingPeople; runner: MarketingRunner;
  connector: MarketingConnector; media: MarketingMedia;
  viewer: MarketingViewer; site: MarketingSite;
  publicFigures: MarketingPublicFigures;
  /** Scroll films; absent means not configured. */
  film?: MarketingFilmPort;
  /** The pictures filed for each reference of the floor (LEDGER 4nt,
   * org/visual-evidence.json), read at the edge. Absent means none is
   * seen, and then no visual piece can pass the floor. */
  visualEvidence?: MarketingVisualEvidence;
};
