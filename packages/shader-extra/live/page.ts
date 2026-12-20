// The browser side of the live run: the extra shaders' own runtime.
import { extraMountShader } from "../src/mount";
import { EXTRA_SHADERS } from "../src/shaders";
import { extraShaderSchema, extraShaderDefaults, extraRenderer }
  from "../src/adapt";

Object.assign(globalThis, { MF: { extraMountShader, EXTRA_SHADERS,
  extraShaderSchema, extraShaderDefaults, extraRenderer } });
