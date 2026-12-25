# Open source: pmndrs drei building blocks (React Three Fiber) (part 3)

Written from the source of pmndrs/drei, whose licence file is MIT, so
code can be adapted with credit. Each entry is one component read for
the technique it uses. drei needs React; a vanilla port of several
pieces exists in pmndrs/drei-vanilla (also MIT, not on the install
allowlist: adapt its code). Not seen running: read from source only.

### KTX2 textures (https://github.com/pmndrs/drei)
- Sector: any 3D site
- Idea: GPU-compressed textures that stay compressed in memory
- Techniques: glb-model
- Built with: React Three Fiber, drei
- Speed: keeps textures compressed on the GPU, so memory drops on phones; upload
  on load
- Phone: the phone answer for big textures
- Arabic: no dependency
- Use for: every model-heavy site
- Source: https://github.com/pmndrs/drei, file src/core/Ktx2.tsx, licence MIT,
  code can be adapted with credit
- Key code idea: Load Basis-encoded textures and upload to the GPU at once
  rather than at first render, to avoid a hitch.

### Camera shake (https://github.com/pmndrs/drei)
- Sector: action, music
- Idea: a handheld wobble on the camera
- Techniques: camera-path
- Built with: React Three Fiber, drei
- Speed: free
- Phone: off under reduced motion
- Arabic: no dependency
- Use for: energetic launches
- Source: https://github.com/pmndrs/drei, file src/core/CameraShake.tsx, licence
  MIT, code can be adapted with credit
- Key code idea: Add noise-based rotation and position offsets to the camera,
  each with its own intensity and speed.
