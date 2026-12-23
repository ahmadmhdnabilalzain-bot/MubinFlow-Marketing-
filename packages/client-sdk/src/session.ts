// The signed-in state: tokens in the store, refreshed when they run
// out, one refresh at a time. A refresh token works once, and a second
// use ends the device, so two refreshes must never run together.
import { send, type Wire } from "./http";
import { fail, failure, ok, type Result } from "./result";
import type { StoredTokens, TokenStore } from "./store";
import type { AuthEvent, Tokens } from "./types";

const GONE = () => fail(failure(401, "not-signed-in",
  "sign in first", "unauthenticated"));

export class Session {
  private flight: Promise<Result<StoredTokens>> | null = null;
  private listeners = new Set<(e: AuthEvent) => void>();
  constructor(private w: Wire, private store: TokenStore,
    private skewMs: number) {}

  on(f: (e: AuthEvent) => void) {
    this.listeners.add(f);
    return () => { this.listeners.delete(f); };
  }
  private emit(e: AuthEvent) {
    for (const f of [...this.listeners]) {
      try { f(e); } catch { /* a listener never breaks a call */ }
    }
  }

  stamp(t: Tokens): StoredTokens {
    const now = this.w.now();
    return { accessToken: t.accessToken, refreshToken: t.refreshToken,
      accessExpiresAt: now + t.expiresIn * 1000,
      refreshExpiresAt: now + t.refreshExpiresIn * 1000,
      device: t.device };
  }
  async keep(t: Tokens, announce = false): Promise<StoredTokens> {
    const s = this.stamp(t);
    await this.store.set(s);
    if (announce) this.emit("signed-in");
    return s;
  }
  /** Waits for a renewal under way, so that what follows it stays. */
  async settled(): Promise<void> {
    await this.flight?.catch(() => undefined);
  }
  async drop(): Promise<void> {
    const had = await this.store.get();
    await this.store.clear();
    if (had) this.emit("signed-out");
  }
  current() { return Promise.resolve(this.store.get()); }

  /** A token good for a call now, refreshed first if it is about to end. */
  async access(): Promise<Result<StoredTokens>> {
    const t = await this.store.get();
    if (!t) return GONE();
    return t.accessExpiresAt - this.skewMs > this.w.now() ? ok(t)
      : this.refresh(t.accessToken);
  }

  /** One refresh at a time: callers that arrive meanwhile share it. */
  refresh(stale: string): Promise<Result<StoredTokens>> {
    this.flight ??= this.rotate(stale).finally(() => { this.flight = null; });
    return this.flight;
  }

  private async rotate(stale: string): Promise<Result<StoredTokens>> {
    const t = await this.store.get();
    if (!t) return GONE();
    if (t.accessToken !== stale) return ok(t); // already renewed
    if (t.refreshExpiresAt <= this.w.now()) {
      await this.drop();
      return GONE();
    }
    const r = await send(this.w, "refresh", { body: {
      refreshToken: t.refreshToken } }, null);
    if (r.ok) return ok(await this.keep(r.value as Tokens));
    if (r.error.kind === "unauthenticated") await this.drop();
    return r; // other failures keep the tokens: try again later
  }
}
