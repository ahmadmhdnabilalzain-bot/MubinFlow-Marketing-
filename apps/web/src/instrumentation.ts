// Next calls `register` once as the server starts, and `onRequestError`
// for every error a request ends in.
import type { Instrumentation } from "next";

export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  // a server never sleeps long on a file's lock (tools/lib/file-lock.mjs)
  process.env.MF_LOCKS_SERVING = "1";
  const { ensureTsLoader } = await import("./server/ts-loader");
  await ensureTsLoader();
  const { renamedSettingNotes } =
    await import("../../../tools/lib/renamed-settings.mjs");
  for (const note of renamedSettingNotes(process.env)) console.warn(note);
  const { stopIfPayRefused } = await import("./server/pay-start");
  stopIfPayRefused(process.env);
  const { stopIfNoTalkStore } = await import("./server/talk-store-start");
  stopIfNoTalkStore(process.env);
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
  const { tellDoor } = await import("./server/door-told");
  await tellDoor(context);
};
