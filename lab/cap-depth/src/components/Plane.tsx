// One artwork plane, sized so it exactly fills the frame at rest and
// bottom-aligned (the same cover rule the CSS version uses).
import { useThree } from '@react-three/fiber';
import type { Texture } from 'three';
import { ART_RATIO, REST_Z, PORTRAIT_SHIFT, type Layer } from './layers';

const MARGIN = 1.22; // extra size so pointer and dolly never show edges

interface Props { layer: Layer; map: Texture; msaa: boolean }

export function Plane({ layer, map, msaa }: Props) {
  const { camera, size } = useThree();
  const cam = camera as import('three').PerspectiveCamera;
  const dist = REST_Z - layer.z;
  const viewH = 2 * dist * Math.tan((cam.fov * Math.PI) / 360);
  const viewW = viewH * (size.width / size.height);
  const h = Math.max(viewH * MARGIN, (viewW * MARGIN) / ART_RATIO);
  const w = h * ART_RATIO;
  const shift = size.width < size.height ? PORTRAIT_SHIFT * w : 0;
  const y = -viewH / 2 - viewH * 0.06 + h / 2;
  const soft = layer.mode === 'soft';
  return (
    <mesh position={[shift, y, layer.z]} renderOrder={soft ? 1 : 0}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial
        map={map}
        toneMapped={false}
        transparent={soft}
        depthWrite={!soft}
        alphaTest={layer.mode === "cut" ? 0.5 : 0}
        alphaToCoverage={msaa && layer.mode === "cut"}
      />
    </mesh>
  );
}
