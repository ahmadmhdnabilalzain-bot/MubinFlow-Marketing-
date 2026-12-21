// A vendor's calls a minute as a sliding window: when does a call fit.
export class Rate {
  constructor(limits) { this.limits = limits; this.log = []; }

  /** Earliest time (ms) at or after `t` when `want` fits. */
  when(t, want) {
    let at = t;
    for (const [dim, lim] of Object.entries(this.limits)) {
      const need = want[dim] ?? 0;
      if (!need) continue;
      if (need > lim) return Infinity;
      at = Math.max(at, this.free(t, dim, need, lim));
    }
    return at;
  }

  free(t, dim, need, lim) {
    const live = this.log.filter((x) => x.at > t - 60_000 && x.dim === dim);
    let total = live.reduce((a, x) => a + x.n, 0);
    if (total + need <= lim) return t;
    for (const x of live) {
      total -= x.n;
      if (total + need <= lim) return x.at + 60_000;
    }
    return t;
  }

  take(t, want) {
    for (const [dim, n] of Object.entries(want)) {
      if (n) this.log.push({ at: t, dim, n });
    }
    if (this.log.length > 4000) {
      this.log = this.log.filter((x) => x.at > t - 60_000);
    }
  }
}

/** What one step asks of its vendor, per minute. */
export function wantOf(step) {
  if (step.res === "model") {
    return { requests: 1, "input-tokens": 40_000,
      "output-tokens": 12_000 };
  }
  return { requests: 1 };
}

/** The per-minute limits of each vendor resource. */
export function ratesOf(inp) {
  const out = { model: new Rate({ requests: inp.model.requests,
    "input-tokens": inp.model["input-tokens"],
    "output-tokens": inp.model["output-tokens"] }) };
  for (const [res, v] of Object.entries(inp.vendors)) {
    if (res !== "model" && v.perMin) {
      out[res] = new Rate({ requests: v.perMin });
    }
  }
  return out;
}
