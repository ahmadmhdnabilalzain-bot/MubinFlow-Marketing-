// The browser side of the live run: the library's own runtime, bundled.
import { marketingMountShader } from "../src/runtime";
import { MARKETING_SHADERS } from "../src/shaders";
import { marketingShaderSchema, marketingShaderDefaults }
  from "../src/schema";
import { marketingRenderer } from "../src/render";

Object.assign(globalThis, { MF: { marketingMountShader, MARKETING_SHADERS,
  marketingShaderSchema, marketingShaderDefaults, marketingRenderer } });
