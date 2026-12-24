// Next calls `register` once as the server starts, and `onRequestError`
// for every error a request ends in.
import type { Instrumentation } from "next";

export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { stopIfPayRefused } = await import("./server/pay-start");
  stopIfPayRefused(process.env);
  const { talkStoreRefusal } = await import("./server/talk-store-start");
  // read from the settings alone: opening the host is not for start-up
  const noStore = talkStoreRefusal(process.env,
    process.env["MARKETING_HOST"] === "prod" ? "prod" : "file");
  if (noStore) {
    console.error(noStore);
    process.exit(1);
  }
  const { startChatDesk } = await import("./server/chat-desk-host");
  startChatDesk();
  const { launchSettingsMissing } =
    await import("./server/launch-settings");
  const missing = launchSettingsMissing(process.env);
  if (missing.length === 0) return;
  console.error(`site launches are switched on, but this web app lacks `
    + `${missing.join(" and ")}: a client's approval given here will not `
    + "match what the runner launches. Set them as the runner has them.");
}

export const onRequestError: Instrumentation.onRequestError = async (
  err, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { logRequestError } = await import("./server/request-error");
  logRequestError(err, request, context);
};
