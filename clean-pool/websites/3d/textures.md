# 3D: Textures you add to a model

## D8. Textures you add
- Colour maps: `colorSpace = THREE.SRGBColorSpace`. Data maps (normal,
  roughness, bump): `THREE.NoColorSpace`.
- Tiled: `wrapS = wrapT = THREE.RepeatWrapping`.
- Seen at an angle:
  `anisotropy = renderer.capabilities.getMaxAnisotropy()`.
- Size to what is seen: 1k for a product, 2k only for a close-up. Never
  4K (B22). `dispose()` what you replace.
