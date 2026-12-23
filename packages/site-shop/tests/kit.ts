// Shared by the tests: a made-up dates shop with hand-made rows, the
// client's policy, and the recorded payment door. Nothing here makes a
// live call and nothing is a real client's figure.
import {
  loadCatalog, memoryStore, recordedDoor, type ClientRow, type Policy,
} from "../src";

export const ACCOUNT = "client-merchant-001";
export const NOW = "2026-12-20T09:00:00Z";

export const rows: ClientRow[] = [
  { id: "dates-ajwa", name: { en: "Ajwa dates 500 g", ar: "تمر عجوة ٥٠٠ غ" },
    priceFils: 4500, statedBy: "client", statedAt: "2026-12-01", stock: 10 },
  { id: "coffee-set", name: { en: "Qahwa set", ar: "طقم قهوة" },
    priceFils: 12000, statedBy: "client", statedAt: "2026-12-01", stock: 3 },
  { id: "custom-box", name: { en: "Made-to-order box", ar: "صندوق حسب الطلب" },
    priceFils: 9000, statedBy: "client", statedAt: "2026-12-01", stock: 5 },
];

export const policy = (over: Partial<Policy> = {}): Policy => ({
  merchant: { accountRef: ACCOUNT, ownedBy: "client",
    legalName: "Sample Dates Trading" },
  refund: { text: { en: "Refunds within 7 days of delivery.",
    ar: "الاسترداد خلال ٧ أيام من التسليم." },
  windowDays: 7, excluded: ["custom-box"], statedBy: "client" },
  delivery: {
    dubai: { fils: 1500, statedBy: "client", statedAt: "2026-12-01" },
    sharjah: { fils: 2000, statedBy: "client", statedAt: "2026-12-01" },
  },
  ...over,
});

export const buyerForm = (over: Record<string, string> = {}) => ({
  name: "Sample Buyer", phone: "+971 50 123 4567", emirate: "dubai",
  address: "Villa 12, Street 4, Al Wasl", ...over,
});

export const fresh = () => ({
  catalog: loadCatalog(rows), store: memoryStore(),
  door: recordedDoor(ACCOUNT), policy: policy(),
});
