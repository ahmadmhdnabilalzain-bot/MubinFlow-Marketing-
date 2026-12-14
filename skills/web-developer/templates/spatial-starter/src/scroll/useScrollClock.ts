import { useFrame } from '@react-three/fiber';
import { useEffect } from 'react';
import { tickScroll, setExternalClock } from './scrollStore';

/** Drive Lenis from the R3F frame loop (call once, inside the Canvas). */
export function useScrollClock(): void {
  useEffect(() => {
    setExternalClock(true);
    return () => setExternalClock(false);
  }, []);
  useFrame(() => tickScroll(performance.now()));
}
