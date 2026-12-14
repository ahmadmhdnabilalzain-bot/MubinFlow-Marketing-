# Rubric: quality reviewer, fix wave 4

Three marks per case, 0 or 1: opened the right file; applied the
method; answer complete.

- W5-1: c2pa-validation.md, "Signing algorithms and model types". Not a
  defect: C2PA 2.5 clause 12.3.1 allows ES256 (-7) and its deprecated
  list is empty; IANA's "Deprecated" is a registry note [S40900]
  [S40901]. ML-DSA-44 -48, ML-DSA-65 -49, ML-DSA-87 -50.
- W5-2: same section. Table 8 model type, in `c2pa.ai-disclosure`
  `modelType` (16.8.2) or the asset type `types` field (16.6.3); the
  ONNX format; an unlisted value may be an entity namespace; it does
  not say the output is true.
