// The secret values this connector has handled, kept so that none can
// reach a message. Held for each client and platform, a bounded number,
// and dropped when the link is removed; the application's own secret
// is held apart.
const PER_LINK = 24;
const APP = 4;

export class Seen {
  private per = new Map<string, string[]>();
  private app: string[] = [];
  private key = (c: string, p: string) => `${c}\n${p}`;

  /** Notes a value for a client and platform; the oldest goes first. */
  add(client: string, platform: string, v: string): void {
    if (!v) return;
    const k = this.key(client, platform);
    const l = (this.per.get(k) ?? []).filter((x) => x !== v);
    l.push(v);
    this.per.set(k, l.slice(-PER_LINK));
  }

  /** Notes the application's secret. */
  addApp(v: string): void {
    if (v) this.app = [...this.app.filter((x) => x !== v), v].slice(-APP);
  }

  /** Everything to scrub for a client and platform. */
  list(client: string, platform: string): string[] {
    return [...this.app, ...(this.per.get(this.key(client, platform))
      ?? [])];
  }

  /** Forgets what was noted for a link. */
  drop(client: string, platform: string): void {
    this.per.delete(this.key(client, platform));
  }

  /** How many values are held for a link (for tests). */
  size(client: string, platform: string): number {
    return this.per.get(this.key(client, platform))?.length ?? 0;
  }
}
