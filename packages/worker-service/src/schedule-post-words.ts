// A post as the client is told of it: by its day and platform, never by
// an id of ours.
import { gulfDate } from "./ads-core";
import { postWords } from "./delay-late";
import type { Words } from "./delay-lines";
import type { ScheduleState } from "./schedule-core";

export function postOf(s: ScheduleState | undefined, id: string,
  known: { at?: string; platform?: string } = {}): Words {
  const slot = s?.planned[id];
  const at = known.at ?? slot?.publishAt;
  const platform = known.platform
    ?? s?.linked.find((a) => a.accountId === slot?.accountId)?.platform;
  return postWords({ id, ...(at ? { day: gulfDate(at) } : {}),
    ...(platform ? { platform } : {}) });
}
