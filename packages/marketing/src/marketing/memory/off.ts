// The "off" forms: they accept what is harmless and say so, or
// refuse with `not-connected`. No real form is behind them yet.
import {
  marketingOk, marketingRefuse, type MarketingFinance,
  type MarketingMedia, type MarketingPeople, type MarketingSite,
  type MarketingViewer,
} from "../ports";

const no = () => marketingRefuse("not-connected",
  "this service is not connected in this version");

/** Finance that keeps nothing and says so. */
export function marketingFinanceOff(): MarketingFinance {
  return {
    record: async () => marketingOk({
      kept: false, note: "finance is off: nothing was recorded",
    }),
  };
}

/** People that refuse every call. */
export function marketingPeopleOff(): MarketingPeople {
  return {
    customer: async () => no(), saveCustomer: async () => no(),
    consent: async () => no(), saveConsent: async () => no(),
  };
}

/** Media that refuses every call. */
export function marketingMediaOff(): MarketingMedia {
  return {
    analyse: async () => no(), render: async () => no(),
    renderPiece: async () => no(),
    estimate: async () => no(), generate: async () => no(),
  };
}

/** A viewer that refuses every call. */
export function marketingViewerOff(): MarketingViewer {
  return { watch: async () => no(), listen: async () => no() };
}

/** A site viewer that refuses every call. */
export function marketingSiteOff(): MarketingSite {
  return { look: async () => no(), read: async () => no(),
    text: async () => no() };
}
