import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, Noise, Vignette, ToneMapping }
  from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import Backdrop from './Backdrop.jsx';
import Glyph from './Glyph.jsx';
import { Fragments, Shafts } from './Fragments.jsx';
import { stepPointer, pointer, introTime, ease } from './clock.js';
import { stepScroll } from './scroll.js';


// Camera flies through Z with the scroll; the light follows the cursor.
function Rig() {
  const { camera, viewport, scene } = useThree();
  const key = useRef();
  useFrame(({ clock }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);
    stepPointer(dt, clock.elapsedTime);
    const sc = stepScroll(dt);
    const e = ease.io(sc);
    camera.position.set(-e * 2.2, e * 0.6, 10 - e * 36);
    camera.lookAt(-e * 1.6, e * 0.2, 10 - e * 36 - 10);
    const l = key.current;
    l.position.set((pointer.sx - 0.5) * viewport.width * 1.3,
      -(pointer.sy - 0.5) * viewport.height * 1.3 + 0.4, 3.6);
    const bloom = ease.out(introTime() / 1.2);
    l.intensity = 520 * bloom;
    scene.environmentIntensity = 1.3 * bloom;
  });
  return (
    <>
      <spotLight ref={key} color="#ffb98a" angle={0.7} penumbra={0.9}
        distance={30} decay={2} />
      <pointLight position={[-6, 3.5, 2]} color="#6aa6ff" intensity={90}
        decay={2} />
      <spotLight position={[7, 6, 5]} color="#ffffff" intensity={340}
        angle={0.22} penumbra={0.5} decay={2} distance={16} />
      <spotLight position={[-5, -5, 5]} color="#dfeaff" intensity={200}
        angle={0.2} penumbra={0.6} decay={2} distance={16} />
      <pointLight position={[6, -3, 3]} color="#ff8a5a" intensity={50}
        decay={2} />
      <pointLight position={[2, 1, -12]} color="#ffb48a"
        intensity={70} distance={16} decay={2} />
      <pointLight position={[-3, -1, -24]} color="#7fb2ff"
        intensity={110} distance={16} decay={2} />
      <pointLight position={[2, 2, -36]} color="#ffb48a"
        intensity={150} distance={16} decay={2} />
    </>
  );
}

export default function Scene() {
  return (
    <>
      <fogExp2 attach="fog" args={['#0a0706', 0.03]} />
      <Backdrop />
      <Rig />
      <Environment resolution={256} frames={1} environmentIntensity={1.4}>
        <Lightformer form="rect" intensity={7} color="#fff1e0"
          position={[0, 5, -2]} scale={[14, 2.2, 1]} />
        <Lightformer form="rect" intensity={4} color="#cfe0ff"
          position={[-7, 1, 1]} rotation-y={Math.PI / 2} scale={[9, 3, 1]} />
        <Lightformer form="rect" intensity={3.2} color="#ffb98a"
          position={[7, 0, 1]} rotation-y={-Math.PI / 2} scale={[9, 3, 1]} />
        <Lightformer form="ring" intensity={3} color="#ffffff"
          position={[0, -3, 4]} scale={4} />
        <Lightformer form="rect" intensity={2} color="#ffffff"
          position={[0, 0, 7]} scale={[10, 1, 1]} />
      </Environment>
      <Glyph />
      <Fragments />
      <Shafts />
      <EffectComposer multisampling={4}>
        <Bloom intensity={0.55} luminanceThreshold={0.62} mipmapBlur />
        <Noise opacity={0.05} premultiply />
        <Vignette offset={0.3} darkness={0.7} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    </>
  );
}
