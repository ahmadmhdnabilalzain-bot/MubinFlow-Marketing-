// Module 7: post stack. Subtle bloom, vignette,
// all behind the single quality switch in shell/quality.ts:
//   low    no composer at all (cheapest, still looks composed)
//   medium vignette
//   high   bloom + vignette
import { Bloom, EffectComposer, Vignette }
  from '@react-three/postprocessing';
import { qualityStore } from '../shell/quality';
import { useStore } from '../store';

export function Post() {
  const level = useStore(qualityStore, (s) => s.level);
  if (level === 'low') return null;
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Vignette offset={0.28} darkness={0.62} eskil={false} />
      {level === 'high' ? (
        <Bloom mipmapBlur luminanceThreshold={0.88} luminanceSmoothing={0.2}
          intensity={0.32} />
      ) : <></>}
    </EffectComposer>
  );
}
