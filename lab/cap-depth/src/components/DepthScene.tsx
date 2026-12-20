// R3F island: layered planes, real perspective, rack-focus depth of field.
// Mounted with client:only (WebGL has no server render); the Astro page
// draws a flat poster underneath, so there is never an empty frame.
import { Suspense, useEffect, useState } from 'react';
import { BudgetCanvas } from './r3f';
import type { Texture } from 'three';
import { FOV, LAYERS, REST_Z } from './layers';
import { layerTexture } from './texture';
import { Plane } from './Plane';
import { Rig } from './Rig';
import { Focus } from './Focus';
import { Hud } from './Hud';

export interface Tier { phone: boolean; texWidth: number; dof: boolean }

export function pickTier(): Tier {
  const phone = matchMedia('(hover: none), (max-width: 700px)').matches;
  return { phone, texWidth: phone ? 1024 : 2048, dof: !phone };
}

function useTextures(width: number) {
  const [maps, setMaps] = useState<Record<string, Texture>>();
  useEffect(() => {
    let live = true;
    Promise.all(LAYERS.map((l) => layerTexture(l.name, width)))
      .then((t) => live && setMaps(
        Object.fromEntries(LAYERS.map((l, i) => [l.name, t[i]]))))
      .catch((e) => console.error(e));
    return () => { live = false; };
  }, [width]);
  return maps;
}

function Scene({ section }: { section: string }) {
  const [tier] = useState(pickTier);
  const maps = useTextures(tier.texWidth);
  const [hud, setHud] = useState({ p: 0, z: REST_Z });
  return (
    <>
      <BudgetCanvas
        className="r3f-canvas"
        dpr={tier.phone ? 1 : [1, 1.5]}
        camera={{ fov: FOV, near: 1, far: 70, position: [0, 0.2, REST_Z] }}
        gl={{ antialias: tier.phone, powerPreference: 'high-performance' }}
        onCreated={() => document.documentElement.dataset.webgl = 'ready'}
      >
        <Suspense fallback={null}>
          {maps && LAYERS.map((l) => (
            <Plane key={l.name} layer={l} map={maps[l.name]}
              msaa={tier.dof} />))}
        </Suspense>
        <Rig section={section} pointer={!tier.phone}
          onProgress={(p, z) => setHud((h) =>
            Math.abs(h.p - p) > 0.01 ? { p, z } : h)} />
        {tier.dof && maps && <Focus />}
      </BudgetCanvas>
      <Hud p={hud.p} z={hud.z} dof={tier.dof} />
    </>
  );
}

// Reduced motion: render nothing, the flat poster stays as the design.
export default function DepthScene({ section }: { section: string }) {
  const [calm] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches);
  return calm ? null : <Scene section={section} />;
}
