# 3D props (Poly Haven, glTF, 1k textures)

These furnish a room around the client's thing. None of them is ever "our
product" or "our dish" (B16, B18, B20).

| Pin id (`model:`) | What | Triangles drawn |
|---|---|---|
| `ArmChair_01` | carved armchair, pale cloth | 11k |
| `modern_arm_chair_01` | oak and black leather chair | 18k |
| `sofa_02` | buttoned dark sofa | 5k |
| `Ottoman_01` | leather footstool | 8k |
| `round_wooden_table_01` | dark round table | 17k |
| `modern_ceiling_lamp_01` | globe pendant | 11k |
| `Lantern_01` | old brass lantern (heavy) | 102k |
| `potted_plant_02` | leafy plant in clay pot (heavy) | 140k |
| `potted_plant_04` | small succulent, white pot | 18k |
| `marble_bust_01` | marble head, classical | 35k |
| `food_apple_01` | red apple | 14k |

The counts are what the renderer drew in one view with its shadow pass.

How to use: load with `GLTFLoader`, measure with `Box3`, scale to real size
and set its foot on the floor (`scene.md`). For a page, pack it first with
`optimise` (Meshopt, WebP) and check the phone budget
(`packages/asset-pipe/README.md`). Packing these props was not tried here.

What makes it look cheap: a model floating; a model lit by a different light
from its neighbours; three unlike styles in one room (carved chair beside a
modern one); a classical bust or a lantern used as a stand-in for an idea.
