/** At most `n` jobs at once; the rest wait their turn in order. */
export function pool(n) {
  let free = n;
  const waiting = [];
  return async (job) => {
    if (free > 0) free -= 1;
    else await new Promise((go) => waiting.push(go));
    try {
      return await job();
    } finally {
      const next = waiting.shift();
      if (next) next(); else free += 1;
    }
  };
}
