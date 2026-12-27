export function markSent(dir: string, ids: string[]): Promise<void>;
export function hasOpenChat(dir: string): boolean;
export function settleChatTalks(dir: string, o?: { ask?: unknown;
  config?: unknown; orderFile?: string }):
  Promise<{ talk: string; state: string }[]>;
export function chatTalkOf(dir: string, id: string): unknown;
