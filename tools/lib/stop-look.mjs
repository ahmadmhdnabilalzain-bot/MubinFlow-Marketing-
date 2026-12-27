// The one look for a declared stop, taken by every paid send directly
// before it goes out. Work that may be stopped runs under `withStopLook`.
import { AsyncLocalStorage } from 'node:async_hooks';

const looks = new AsyncLocalStorage();

export const STOPPED = 'stopped by our team: nothing was sent';

export const withStopLook = (stopped, fn) => (stopped
  ? looks.run(stopped, fn) : fn());

export const stoppedNow = async () => Boolean(await looks.getStore()?.());
