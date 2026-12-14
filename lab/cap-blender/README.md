# cap-blender lab

Three products modelled by script in Blender (bpy), baked, exported to
glTF, compressed and shown in three.js. Recipes:
`skills/web-developer/library/craft/cap-blender-*.md`.

Build (needs `pip install bpy` 5.3, Pillow, numpy; Node 22):

    python3 blender/textures.py                 # self-made textures
    python3 blender/build.py bottle             # also lantern, phone
    python3 blender/bake.py bottle              # AO + lightmap
    python3 blender/export_baked.py bottle      # GLB with occlusion
    node tools/compress.mjs                     # meshopt + webp, sizes
    python3 blender/stills.py bottle --size 2048 --samples 128
    python3 blender/gallery_still.py --size 2048 --samples 128

View: `npm install && npm run dev` (port 4751), then `viewer.html?p=`
bottle, lantern or phone (split: raw left, baked right) and
`gallery.html`. Shots: `NODE_PATH=$(npm root -g) node tools/shoot.mjs`.

Layout: `blender/` scripts and .blend sources, `public/models` GLBs and
bake maps, `public/posters` Cycles stills used as fallbacks, `shots/`
captures, `sizes.json` and `blender/render_times.json` measurements.
