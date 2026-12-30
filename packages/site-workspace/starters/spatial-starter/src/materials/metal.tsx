// Module 3b: brushed metal. Anisotropy plus a streak roughness map
// painted once on a small canvas (256 x 256, no asset to download).
import { useMemo } from 'react';
import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';

function brushedMap(): CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  g.fillStyle = '#808080';
  g.fillRect(0, 0, size, size);
  for (let i = 0; i < 1800; i++) {
    const y = Math.random() * size;
    const l = 30 + Math.random() * 140;
    const x = Math.random() * size;
    const v = 90 + Math.random() * 90;
    g.strokeStyle = `rgba(${v},${v},${v},0.35)`;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + l, y);
    g.stroke();
  }
  const t = new CanvasTexture(c);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.repeat.set(2, 2);
  t.colorSpace = SRGBColorSpace;
  return t;
}

export function BrushedMetal({ color = '#e4e7ec', ...rest }: {
  color?: string;
} & Record<string, unknown>) {
  const map = useMemo(brushedMap, []);
  return (
    <meshPhysicalMaterial color={color} metalness={1} roughness={0.38}
      roughnessMap={map} anisotropy={0.85} anisotropyRotation={0}
      envMapIntensity={2} {...rest} />
  );
}
