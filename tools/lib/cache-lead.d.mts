export function leadCache<T>(texts: string[], model: string,
  run: (started: () => void) => Promise<T>): Promise<T>;
