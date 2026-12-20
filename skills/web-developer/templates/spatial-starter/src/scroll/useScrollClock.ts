import { useFrame } from '@react-three/fiber';
import { useEffect } from 'react';
import { tickScroll, setExternalClock } from './scrollStore';

/** Read native scroll from the R3F frame loop (call once, in the Canvas). */
export function useScrollClock(): void {
  useEffect(() => {
    setExternalClock(true);
    return () => setExternalClock(false);
  }, []);
  useFrame(() => tickScroll(performance.now()));
}
