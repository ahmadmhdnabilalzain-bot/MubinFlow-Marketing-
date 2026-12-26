// Before a change that loses an answer or changes the price: the
// payment page open for that service is closed, so no page takes money
// for what the order said before. A refusal here means the change is not
// taken.
import { signupWorld } from "./signup";

export async function closeOpenPage(client: string, service: string) {
  const r = await (await signupWorld()).flow.closePage(client, service);
  return r.ok ? undefined
    : { ok: false as const, code: r.code, message: r.message };
}
