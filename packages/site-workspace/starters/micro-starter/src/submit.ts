// Sends the brief. It resolves only after the server said yes, so the
// button can never say "sent" for a brief that went nowhere.
type Post = (url: string, init: {
  method: string; body: unknown;
}) => Promise<{ ok: boolean }>;

export async function submit(
  url: string, email: string, body: unknown,
  post: Post = fetch as unknown as Post,
): Promise<void> {
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Add an email');
  if (!url) throw new Error('Form not connected');
  let ok = false;
  try { ok = (await post(url, { method: 'POST', body })).ok; } catch {
    ok = false;
  }
  if (!ok) throw new Error('Could not send. Retry');
}

// A switch is a button, so FormData leaves it out: add each by name.
export function choices(
  data: { append(k: string, v: string): void },
  switches: Iterable<{ getAttribute(k: string): string | null }>,
): void {
  for (const s of switches) {
    data.append(s.getAttribute('aria-label') ?? 'choice',
      s.getAttribute('aria-checked') ?? 'false');
  }
}
