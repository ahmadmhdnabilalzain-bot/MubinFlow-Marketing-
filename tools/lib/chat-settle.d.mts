export function hasOpenChat(dir: string): boolean;
export function settleChatTalks(dir: string, o?: { ask?: unknown;
  config?: unknown; orderFile?: string }):
  Promise<{ talk: string; state: string }[]>;
