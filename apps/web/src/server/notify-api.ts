// The client API's notification ports over this process's store: the
// client is always the seat's own, never anything the request says.
import type { ClientApiPorts } from "@payroll/marketing-client-api";
import { subId, theNotifyStore, type NotifyStore, type Sub }
  from "./notify-store";
import { vapidOf } from "./vapid";

type P = Pick<ClientApiPorts, "pushSave" | "pushRemove" | "pushKey"
  | "inbox" | "markRead">;

export function notifyApiPorts(store: () => NotifyStore =
  theNotifyStore): P {
  return {
    async pushSave(seat, client, b) {
      const at = new Date().toISOString();
      const base = { client, user: seat.signer.userId,
        lang: b.lang, createdAt: at };
      const sub: Sub = b.kind === "web"
        ? { ...base, kind: "web", id: subId(client, b.endpoint!),
          endpoint: b.endpoint!, keys: b.keys! }
        : { ...base, kind: "mobile", id: subId(client, b.token!),
          platform: b.platform!, token: b.token! };
      await store().addSub(sub);
      return { ok: true, value: { id: sub.id } };
    },
    async pushRemove(_s, client, id) {
      return (await store().removeSub(client, id))
        ? { ok: true, value: true }
        : { ok: false, code: "not-found", message: "no such device" };
    },
    pushKey: async () => vapidOf()?.publicKey ?? null,
    async inbox(_s, client) {
      const items = await store().inboxOf(client);
      return { ok: true, value: { unread: items.filter((i) => !i.read)
        .length, items: items.map((i) => ({ id: i.id, kind: i.kind,
        title: i.title, body: i.body, url: i.url, at: i.at,
        read: i.read })) } };
    },
    async markRead(_s, client) {
      await store().markRead(client);
      return { ok: true, value: true };
    },
  };
}
