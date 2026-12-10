# @payroll/marketing-edit-remote

The Blender finishing engine on a RunPod machine rented per edit
(LEDGER 4bv). `remoteBlenderEngine` is a `FinishingEngine`: it builds
the suite's Blender job, uploads it and the media through the file
gateway, starts a Secure Cloud pod from `mf-blender`, waits for the
result object, downloads it and ends the pod.

- Gateway: `engines/files-gateway` (Worker `mf-files`, R2 bucket
  `mf-media`, objects expire after 7 days). The bearer token is
  kept in `~/.config/mubinflow/gateway-token`; see
  `tools/gateway-token.mjs`.
- Image: `engines/blender-image`, built by `.github/workflows/
  blender-image.yml` into `ghcr.io/ahmadmhdnabilalzain-bot/mf-blender`.
- Cards: `data/gpus.json`, 16 GB or more, cheapest first.
- A pod never outlives 60 minutes: the runner stops itself and the
  engine ends the pod too. Cost is the pod's hourly rate times the
  seconds run, in `report.remote`.
- Not built remotely yet: a look table (`look`), refused by name.
