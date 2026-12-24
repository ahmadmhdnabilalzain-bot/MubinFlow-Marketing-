// Where a social order's client is (LEDGER 4er): what they wrote in the
// open talk and to support; asked once when none of it names a city.
import { queueClientMessage } from "@payroll/marketing-worker-service";
import { marketingChatKey } from "@payroll/contract";
import type { City, Leaf } from "@payroll/marketing-field-library";
import type { ProdHost } from "./build";
import { clientWords } from "./client-words";
import { pgRecords } from "./kv";
import { serviceHost } from "./service-host";

/** The host's own maps source (Places), when Google is on. */
const finder = (h: ProdHost) => {
  const maps = h.vendors.mapsSource;
  return maps && ((words: string, city: string) => maps.gather(
    { en: words } as Leaf, { id: city, en: city } as City,
    h.time.iso().slice(0, 10)));
};

export const clientPlace = (h: ProdHost) => ({
  find: finder(h),
  texts: async (c: string) => {
    const talk = await h.ports.store.get(c, "intake-chat",
      marketingChatKey(c, "organic-social"));
    return [talk.ok ? JSON.stringify(talk.record) : "",
      ...(await clientWords(h)(c)).map((x) => x.message)];
  },
  askCity: async (c: string, o: string) => {
    const records = pgRecords(h.db, h.time.iso);
    await queueClientMessage({ host: serviceHost(h), records }, {
      client: c, key: `city/${o}`, kind: "question", at: h.time.iso(),
      en: "Which city is your business in? We look at who you compete "
        + "with there. Please answer on the Support page.",
      ar: "في أي مدينة يقع نشاطكم؟ ندرس من ينافسكم فيها. "
        + "يرجى الرد من صفحة الدعم." });
  },
});
