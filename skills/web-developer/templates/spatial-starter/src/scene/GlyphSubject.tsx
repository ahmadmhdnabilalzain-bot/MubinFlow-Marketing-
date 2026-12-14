// A glyph as the subject: extruded from an OFL font, bevelled, floating,
// leaning toward the pointer with spring physics.
import { useFrame } from '@react-three/fiber';
import { useRef, type ReactNode } from 'react';
import type { Group } from 'three';
import { useGlyph } from '../glyph/useGlyph';
import { useTilt } from '../interaction/useTilt';
import { isReducedMotion } from '../motion/reduced';

export const GLYPH_FONT =
  `${import.meta.env.BASE_URL}fonts/glyph-display.typeface.json`;

export function GlyphSubject({ char, position, size = 5, children }: {
  char: string;
  position: [number, number, number];
  size?: number;
  children: ReactNode;
}) {
  const geometry = useGlyph(GLYPH_FONT, char, {
    size, depth: size * 0.17, bevel: size * 0.022,
  });
  const tilt = useTilt<Group>(0.38);
  const bob = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (bob.current && !isReducedMotion()) {
      bob.current.position.y = Math.sin(clock.elapsedTime * 0.6) * 0.12;
    }
  });
  return (
    <group position={position}>
      <group ref={bob}>
        <group ref={tilt}>
          <mesh geometry={geometry}>{children}</mesh>
        </group>
      </group>
    </group>
  );
}
