// The library's schema, normaliser and renderer take a definition by
// value, so they run the extra shaders unchanged. Only the library's
// closed `family` union differs, and none of them reads it.
import { marketingRenderer, marketingShaderDefaults,
  marketingShaderNormalise, marketingShaderSchema,
  type MarketingRenderer, type MarketingShaderDef,
  type MarketingShaderSchema, type MarketingShaderSettings }
  from "@payroll/marketing-shader-library";
import { extraShaderById } from "./shaders";
import type { ExtraShaderDef } from "./types";

const lib = (d: ExtraShaderDef): MarketingShaderDef =>
  d as unknown as MarketingShaderDef;

export const extraShaderSchema = (id: string): MarketingShaderSchema =>
  marketingShaderSchema(lib(extraShaderById(id)));

export const extraShaderDefaults = (id: string):
  MarketingShaderSettings =>
  marketingShaderDefaults(extraShaderSchema(id));

export const extraShaderNormalise = (id: string, raw: unknown):
  MarketingShaderSettings =>
  marketingShaderNormalise(extraShaderSchema(id), raw);

export const extraRenderer = (gl: WebGL2RenderingContext,
  d: ExtraShaderDef): MarketingRenderer =>
  marketingRenderer(gl, lib(d));
