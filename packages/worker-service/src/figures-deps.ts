// What the figures code is built over.
import type {
  MarketingConnector, MarketingStore,
} from "@payroll/marketing/marketing";

export type FigureDeps = {
  store: MarketingStore;
  read: MarketingConnector["read"];
  now: () => Promise<string>;
};
