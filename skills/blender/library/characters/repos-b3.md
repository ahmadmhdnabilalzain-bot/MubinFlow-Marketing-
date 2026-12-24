# Open repositories for characters and animation (unit B3)

Read: 2026-12-13; read again in full 2026-12-14. On that day the licence
file of every repository below that has one was fetched again from its raw
link (all matched the entry, including GameRig GPL-2.0, video-to-3d-mocap
MIT, greasepencil_tools, LSCherry, HJT_Shaders, StellarToon, gacha-setup
and BlenRig GPL-3.0, VIPER and sl-animation MIT, Rokoko LGPL-3.0, OpenPose
non-commercial; MB-Lab still has none at four paths). GitHub's API refused
this session, so every "last activity" date is the 2026-12-13 reading, not
re-read. Nothing was installed or run: all the code here is third-party.
Licence files were read raw at each entry's link. Last activity is the last
push date from the GitHub search record on the same day. "Headless in
5.3" is [unverified] for every add-on except Rigify, which was run with
the bpy 5.3.1 module [S755]; the other add-ons were not installed.
Nothing is vendored into this repository; no add-on code is copied
(4gu).

Rule from 4gu: the render is the client's work whatever the add-on
licence; each tool's own code keeps its licence. A GPL or AGPL tool is
run as a tool, never merged into the product. Where a licence is
missing, all rights stay with the author: do not use the code.

Verdicts: USE (commercial use is allowed), STUDY ONLY (method only,
no code copied) or REJECT (with the reason).

Free asset sources, facts only, not used in client work: Poly Haven (CC0
[S737]), MPFB2 assets (CC0 [S730]),
Blender Studio characters (CC-BY [S736]). Check each page before use.

# With a licence file read

## 1. Rigify (bundled with Blender)
- link: https://docs.blender.org/manual/en/latest/addons/rigify/index.html
- licence: Blender GPL; its file not read here; the manual says a generated
  rig needs no add-on [S700]
- last activity: ships with Blender 5.3
- gives: modular rigs, meta-rigs for human and animals
- headless in 5.3: yes, with `default_set=True` when enabling [S755]
- verdict: USE (output is yours)

## 2. MPFB2 (MakeHuman for Blender)
- link: https://github.com/makehumancommunity/mpfb2
- licence: code GPLv3, assets CC0 1.0, output claimed as your data [S730]
- last activity: pushed 2026-12-12
- gives: human base meshes, clothes, rigs, poses, expressions
- headless in 5.3: unverified; has a Python API
- verdict: STUDY ONLY; free assets, not used in client work

## 3. MediaPipe
- link: https://github.com/google-ai-edge/mediapipe
- licence: Apache-2.0 [S734]
- last activity: pushed 2026-12-12
- gives: 33-landmark pose, hands and face tracking from video [S733]
- headless in 5.3: runs in plain Python, outside Blender
- verdict: USE

## 4. Rhubarb Lip Sync
- link: https://github.com/DanielSWolf/rhubarb-lip-sync
- licence: MIT; output belongs to you [S729]
- last activity: pushed 2026-12-12
- gives: mouth cues from audio, JSON [S728]
- headless in 5.3: command line, no Blender
- verdict: USE

## 5. Poly Haven
- link: https://polyhaven.com/license
- licence: CC0 [S737]
- last activity: live site
- gives: HDRIs, textures, models
- headless in 5.3: assets only
- verdict: STUDY ONLY; free assets, not used in client work

## 6. Blender Studio characters (Rex)
- link: https://studio.blender.org/characters/rex/v1/
- licence: CC-BY, credit needed; made for Blender 3.1 [S736]
- last activity: 12 Nov 2021
- gives: production rig with poses and expressions
- headless in 5.3: the page now says it requires Blender 3.3 to 3.6 and
  may break on higher versions (read 2026-12-14) [S736]; test
- verdict: STUDY ONLY; study its layout, not used in client work

## 7. GameRig
- link: https://github.com/Arminando/GameRig
- licence: GPL-2.0 [S738]
- last activity: pushed 2026-02-26
- gives: Rigify-based rigs for game export
- headless in 5.3: unverified
- verdict: USE as a tool only if a game export is asked; no code copied

## 8. Retarget (KBSBAUDRICE)
- link: https://github.com/KBSBAUDRICE/Retarget
- licence: GPL-3.0 [S739]
- last activity: pushed 2026-11-30
- gives: rig conversion and retarget
- headless in 5.3: unverified
- verdict: USE as a tool after a 5.3 headless test

## 9. BlendArMocap
- link: https://github.com/cgtinker/BlendArMocap
- licence: GPL-3.0 [S740]
- last activity: pushed 2025-12-01
- gives: MediaPipe tracking in Blender, transfer to Rigify
- headless in 5.3: unverified; built around live and file detection
- verdict: USE as a tool after a test; else study

## 10. FreeMoCap
- link: https://github.com/freemocap/freemocap
- licence: AGPL-3.0 [S732]
- last activity: pushed 2026-12-02
- gives: multi-camera markerless capture [S731]
- headless in 5.3: separate tool, Python 3.9 to 3.11 [S731]
- verdict: USE standalone, keep only the data; never embed in a product

## 11. MotionBERT
- link: https://github.com/Walter0807/MotionBERT
- licence: code Apache-2.0 [S741]; weights terms not read
- last activity: pushed 2026-03-14
- gives: 2D to 3D pose lifting
- headless in 5.3: GPU, outside Blender
- verdict: STUDY ONLY until the weights terms are read

## 12. 4D-Humans
- link: https://github.com/shubham-goel/4D-Humans
- licence: code MIT [S742]; needs the SMPL model after registering
- last activity: pushed 2026-02-07
- gives: video to body mesh
- headless in 5.3: GPU, outside Blender
- verdict: STUDY ONLY: the SMPL licence, read 2026-12-14, allows
  non-commercial research and artistic use only [S19007]

## 13. WHAM
- link: https://github.com/yohanshin/WHAM
- licence: code MIT [S743]; SMPL needs registration
- last activity: pushed 2024-04-18
- gives: world-grounded video capture
- headless in 5.3: GPU, outside Blender
- verdict: STUDY ONLY: SMPL licence is non-commercial [S19007]; stale

## 14. OpenPose
- link: https://github.com/CMU-Perceptual-Computing-Lab/openpose
- licence: non-commercial research only [S744]
- last activity: pushed 2024-08-03
- gives: multi-person keypoints
- headless in 5.3: outside Blender
- verdict: REJECT: non-commercial

## 15. video-to-3d-mocap
- link: https://github.com/cg960/video-to-3d-mocap
- licence: MIT [S745]
- last activity: pushed 2026-11-04
- gives: multi-person video to 3D motion, mannequin studio
- headless in 5.3: unverified
- verdict: STUDY ONLY: new, models behind it not read

## 16. LSCherry
- link: https://github.com/lvoxx/LSCherry
- licence: GPL-3.0 [S747]
- last activity: pushed 2026-12-11
- gives: toon framework, cross-toon materials
- headless in 5.3: unverified
- verdict: STUDY ONLY: aimed at game-model looks

## 17. HJT_Shaders
- link: https://github.com/GladiusTyrfing/HJT_Shaders
- licence: GPL-3.0 [S748]
- last activity: pushed 2026-12-13
- gives: game-accurate toon shaders
- headless in 5.3: unverified
- verdict: STUDY ONLY: a copy of a game look is not ours to make

## 18. Blender-StellarToon
- link: https://github.com/festivities/Blender-StellarToon
- licence: GPL-3.0 [S749]
- last activity: archived, pushed 2024-03-03
- gives: a named game character shader for Goo Engine
- headless in 5.3: needs Goo Engine
- verdict: REJECT: archived, other engine, copies a named game

## 19. gacha-setup
- link: https://github.com/PaoloESAN/gacha-setup
- licence: GPL-3.0 [S750]
- last activity: pushed 2026-12-13
- gives: rigging and shaders for game-extracted models
- headless in 5.3: unverified
- verdict: REJECT: provenance of the models it targets

## 20. greasepencil_tools
- link: https://github.com/Pullusb/greasepencil_tools
- licence: GPL-3.0 [S746]
- last activity: pushed 2026-10-24
- gives: interactive Grease Pencil helpers
- headless in 5.3: interactive, little use headless
- verdict: STUDY ONLY

## 21. VIPER facial capture
- link: github.com/Daniel-W-Blender-Python/
  VIPER-Blender-Facial-Motion-Capture
- licence: MIT add-on, MediaPipe notice [S751]
- last activity: pushed 2025-02-22
- gives: webcam face capture to shape keys
- headless in 5.3: unverified
- verdict: STUDY ONLY: stale

## 22. sl-animation-blender
- link: https://github.com/lanthaon/sl-animation-blender
- licence: MIT [S752]
- last activity: pushed 2021-07-28
- gives: MediaPipe holistic capture demo
- headless in 5.3: old Blender
- verdict: STUDY ONLY: stale

# Without a usable licence

## 23. blender-rhubarb-lipsync (scaredyfish)
- link: https://github.com/scaredyfish/blender-rhubarb-lipsync
- licence: no licence on the repository record
- last activity: pushed 2023-09-22
- gives: wrapper for Rhubarb in Blender
- headless in 5.3: unverified
- verdict: REJECT for code: no licence; call the Rhubarb command line instead

## 24. freemocap_tools (ajc27-git)
- link: https://github.com/ajc27-git/freemocap_tools
- licence: no licence on the repository record
- last activity: pushed 2025-08-07
- gives: adapts FreeMoCap output in Blender
- headless in 5.3: unverified
- verdict: REJECT for code: no licence

## 25. InAIte and CrowdMixer CE
- link: https://github.com/Peter-Noble/InAIte
- licence: InAIte: none; CrowdMixer CE: unclear
- last activity: 2016 and 2026-07-23
- gives: crowd add-ons
- headless in 5.3: unverified
- verdict: REJECT: licences unclear; use the crowd tiers

## 26. Mixamo
- link: https://www.mixamo.com
- licence: Adobe terms, not read
- last activity: live service
- gives: rigs and motion library
- headless in 5.3: needs an account
- verdict: REJECT: not open, terms not read


## 27. CloudRig (Blender Studio)
- link: https://gitlab.com/blender/CloudRig
- licence: GPL-3.0, the LICENSE file read at GitLab 2026-12-14 (the earlier
  read was rate-limited)
- last activity: not read
- gives: studio rig generator on top of Rigify [S757]
- headless in 5.3: unverified
- verdict: STUDY ONLY: licence now read (GPL-3.0, usable as a tool), but no
  5.3 headless test has run, so it is not used

## 28. BlenRig
- link: https://github.com/jpbouza/BlenRig
- licence: GPL-3.0 [S760]
- last activity: pushed 2026-11-16
- gives: a full body and face rigging system
- headless in 5.3: unverified
- verdict: STUDY ONLY: Rigify is built in and tested; BlenRig adds a
  second system to learn for no clear gain here

## 29. Rokoko Studio Live for Blender
- link: https://github.com/Rokoko/rokoko-studio-live-blender
- licence: LGPL-3.0 [S761]
- last activity: pushed 2026-11-12
- gives: live capture streamed from Rokoko Studio
- headless in 5.3: unverified
- verdict: REJECT: needs Rokoko's own software and suit, a paid service

## 30. MB-Lab
- link: https://github.com/animate1978/MB-Lab
- licence: no licence file found at LICENSE, LICENSE.md, LICENSE.txt or
  COPYING; GitHub shows none
- last activity: archived, pushed 2024-07-21
- gives: character creation based on a closed-source predecessor
- headless in 5.3: unverified
- verdict: REJECT: archived, licence unclear

## Re-read and Choosing (2026-12-14)

Licence field and last push of the repositories named here were read
again today through the GitHub search API [S13922]; none differed
from the verdicts above. Rhubarb's LICENSE.md was read in full: MIT,
and the lip-sync data it produces belongs to the user.

- Lip sync: the Rhubarb command line, with output kept; not a
  Blender add-on wrapper whose repository has no licence.
- Motion capture from video: a permissive pose model (MediaPipe,
  Apache-2.0) with the agency's own retarget; not an AGPL stack
  shipped inside a client product.
- Bodies: a generated, scanned or supplied model (5bd); MPFB2 only to
  study, never in client work.
- Rigs: Rigify (bundled), or GameRig as a tool for a game export;
  not a rig built by hand for one shot.
- Near alternative: hand keys, or the client's own supplied capture
  (nobody of ours performs, 4so); Mixamo is rejected above (terms not read).
