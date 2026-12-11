# asset-pipe: web-ready 3D for the web developer agent

Turns what a brief needs into small, budgeted 3D files.

- `src/procedural/`: models made in code with Three.js (a product
  bottle, an abstract sculpture, an architectural block). `exportGlb`
  writes them with Three's `GLTFExporter`.
- `optimise`: glTF-Transform. Dedup, instancing of repeats, prune,
  weld, then Meshopt (default) or Draco for geometry and WebP for
  textures, capped at 1024 px on the phone tier and 2048 px on desktop.
  KTX2 is used only when `toktx` is installed; otherwise the report
  says it fell back to WebP.
- `measure` and `report`: triangles, draw calls, decoded texture
  memory and file size against a budget for the `desktop` or `phone`
  tier (`BUDGETS` in `src/types.ts`).
- `fetchPolyHavenHdri`, `fetchAmbientCgMaterial`: CC0 environment maps
  and materials. Nothing is stored in the repository: files go to
  `packages/asset-pipe/.asset-cache/` (git ignores it) and each one is
  written to `licences.json` there with its source and licence. The
  fetcher can be swapped, so tests make no network calls.
- `paidModel`: typed seam for paid image-to-3D or text-to-3D. It
  throws `PaidModelRefused` until the owner connects a service.

## Run

```
pnpm --filter @payroll/marketing-asset-pipe samples
pnpm --filter @payroll/marketing-asset-pipe samples -- --tier phone
```

Builds the three samples into `.asset-cache/samples/` as `.glb` plus a
`.report.txt` and `.report.json` each. Exit code 1 if any is over budget.

## Licences

Dependencies: glTF-Transform (MIT), draco3dgltf (Apache-2.0),
meshoptimizer (MIT), sharp (Apache-2.0), three (MIT). Poly Haven and
ambientCG assets are CC0. No claim of certification is made.
