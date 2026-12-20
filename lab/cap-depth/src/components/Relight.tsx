// Pointer-lit desert: a lamp you move over a rendered scene, shaded with
// a real normal map. Desktop follows the pointer; phone follows scroll.
import { useEffect, useMemo, useRef, useState } from 'react';
import { BudgetCanvas, useFrame, useThree } from './r3f';
import { MathUtils, SRGBColorSpace, TextureLoader, Vector2 } from 'three';
import type { ShaderMaterial } from 'three';
import { fragment, vertex } from './relightShader';
import { scrollProgress } from './Rig';

const ART = 16 / 9;

function useMaps() {
  const [maps, setMaps] = useState<[import('three').Texture,
    import('three').Texture]>();
  useEffect(() => {
    const load = new TextureLoader();
    Promise.all(['/art/full.webp', '/art/normal.webp'].map(
      (u) => load.loadAsync(u))).then(([c, n]) => {
      c.colorSpace = SRGBColorSpace; // normals stay linear
      setMaps([c, n]);
    });
  }, []);
  return maps;
}

function Quad({ maps, touch, section }: {
  maps: NonNullable<ReturnType<typeof useMaps>>;
  touch: boolean; section: string;
}) {
  const mat = useRef<ShaderMaterial>(null);
  const { size } = useThree();
  const lamp = useRef(new Vector2(0.3, 0.45));
  const uniforms = useMemo(() => ({
    uColor: { value: maps[0] }, uNormal: { value: maps[1] },
    uLamp: { value: new Vector2(0.3, 0.45) }, uHeight: { value: 0.35 },
    uAspect: { value: 1 }, uArt: { value: ART }, uDim: { value: 0.42 },
  }), [maps]);
  useFrame(({ pointer }, dt) => {
    const u = mat.current!.uniforms;
    u.uAspect.value = size.width / size.height;
    const p = scrollProgress(document.getElementById(section));
    const tx = touch ? 0.1 + 0.8 * p : pointer.x * 0.5 + 0.5;
    const ty = touch ? 0.42 + 0.1 * Math.sin(p * 6.28) : pointer.y * 0.5 + 0.5;
    lamp.current.x = MathUtils.damp(lamp.current.x, tx, 6, dt);
    lamp.current.y = MathUtils.damp(lamp.current.y, ty, 6, dt);
    u.uLamp.value.copy(lamp.current);
  });
  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial ref={mat} uniforms={uniforms}
        vertexShader={vertex} fragmentShader={fragment} />
    </mesh>
  );
}

function Scene({ section }: { section: string }) {
  const maps = useMaps();
  const [touch] = useState(
    () => matchMedia('(hover: none)').matches);
  return (
    <BudgetCanvas className="r3f-canvas" dpr={touch ? 1 : [1, 1.5]}
      gl={{ antialias: false }}
      onCreated={() => { document.documentElement.dataset.webgl = 'ready'; }}>
      {maps && <Quad maps={maps} touch={touch} section={section} />}
    </BudgetCanvas>
  );
}

// Reduced motion: no canvas, the poster (the lit render) stays.
export default function Relight({ section }: { section: string }) {
  const [calm] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches);
  return calm ? null : <Scene section={section} />;
}
