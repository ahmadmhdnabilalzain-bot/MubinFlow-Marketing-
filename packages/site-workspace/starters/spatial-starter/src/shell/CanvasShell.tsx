// Module 1: the canvas shell. Full viewport, pixel ratio clamped to
// [1, 2], frameloop paused when the tab is hidden, adaptive performance
// through drei PerformanceMonitor, and a still when WebGL is missing.
import { PerformanceMonitor } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Suspense, type ReactNode } from 'react';
import { useReducedMotion } from '../motion/reduced';
import { useStore } from '../store';
import type { Locale } from '../types';
import { ErrorBoundary } from './ErrorBoundary';
import { Fallback } from './Fallback';
import { qualityStore, setDpr, stepQuality } from './quality';
import { useTabVisible } from './useTabVisible';
import { hasWebGL } from './webgl';

const WEBGL = hasWebGL();

export default function CanvasShell({ locale, children }: {
  locale: Locale;
  children: ReactNode;
}) {
  const visible = useTabVisible();
  const reduced = useReducedMotion();
  const dpr = useStore(qualityStore, (s) => s.dpr);
  if (!WEBGL) return <Fallback locale={locale} />;
  // Reduced motion renders on demand: one composed frame, no loop.
  const frameloop = reduced ? 'demand' : visible ? 'always' : 'never';
  return (
    <ErrorBoundary fallback={<Fallback locale={locale} />}>
      <Canvas className="stage" dpr={[1, dpr]} frameloop={frameloop}
        camera={{ fov: 32, near: 0.1, far: 120, position: [0, 0, 9] }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
        aria-hidden="true">
        <PerformanceMonitor
          onDecline={() => stepQuality(-1)}
          onIncline={() => stepQuality(1)}
          onChange={({ factor }) => setDpr(1 + factor)}
          flipflops={3}
          onFallback={() => stepQuality(-1)}
        />
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
    </ErrorBoundary>
  );
}
