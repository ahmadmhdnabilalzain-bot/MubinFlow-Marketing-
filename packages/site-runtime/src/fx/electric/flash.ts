// Photosensitivity guard. A flash is allowed only if fewer than two
// others fell in the last 1.1 seconds, so no second ever holds three.
// The extra 100 ms absorbs frame jitter between asking and painting.
const SAFE_PER_SECOND = 2;
const WINDOW_MS = 1100;

export class FlashGovernor {
  private readonly max: number;
  private at: number[] = [];
  constructor(max = SAFE_PER_SECOND) {
    this.max = Math.max(1, Math.min(max, SAFE_PER_SECOND));
  }
  allow(now: number): boolean {
    this.at = this.at.filter((t) => t > now - WINDOW_MS);
    if (this.at.length >= this.max) return false;
    this.at.push(now);
    return true;
  }
}
