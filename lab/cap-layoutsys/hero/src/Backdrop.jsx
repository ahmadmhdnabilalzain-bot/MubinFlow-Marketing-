import { useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ShaderMaterial } from 'three';
import { backdropFrag, backdropVert } from './shaders.js';
import { introTime, pointer, ease } from './clock.js';

// Full-screen light: sits behind everything and is seen through glass.
export default function Backdrop() {
  const { size } = useThree();
  const mat = useMemo(() => new ShaderMaterial({
    vertexShader: backdropVert, fragmentShader: backdropFrag,
    depthTest: false, depthWrite: false,
    uniforms: {
      uTime: { value: 0 }, uIntro: { value: 0 }, uAspect: { value: 1 },
      uMouse: { value: [0.5, 0.5] },
    },
  }), []);
  useFrame(({ clock }) => {
    const u = mat.uniforms;
    u.uTime.value = clock.elapsedTime;
    u.uIntro.value = ease.io(introTime() / 1.1);
    u.uAspect.value = size.width / size.height;
    u.uMouse.value = [pointer.sx, 1 - pointer.sy];
  });
  return (
    <mesh renderOrder={-10} frustumCulled={false}>
      <planeGeometry args={[1, 1]} />
      <primitive object={mat} attach="material" />
    </mesh>
  );
}
