// The shader blocks (shader-sky ... shader-solid, shader-extra): a
// canvas behind the fallback, the settings are the block's props.
import { marketingMountShader } from "@src/shader-library/src/runtime";
import { marketingShaderLookSettings, marketingShaderLooks }
  from "@src/shader-library/src/named-looks";
import { extraMountShader } from "@src/shader-extra/src/mount";
import { layer, type Adapter } from "./core";

const make = (mount: any): Adapter => (host, props, env) => {
  const { shader, look, pointer, ...rest } = props;
  if (look && !marketingShaderLooks(shader).some((l) => l.id === look))
    throw new Error(`the look ${look} is not one of ${shader}`);
  const settings = look ? { ...rest, ...marketingShaderLookSettings(look) }
    : rest;
  const cv = layer(host);
  // ripples are light over the real picture the mount holds, never a
  // scene of their own: laid above it, adding light only
  if (host.dataset.mfBlock === "shader-ripples") {
    cv.style.zIndex = "0";
    cv.style.mixBlendMode = "screen";
    cv.style.opacity = "0.6";
  }
  const m = mount(cv, shader, { settings,
    pointer: env.reducedMotion ? "off" : pointer,
    reducedMotion: env.reducedMotion });
  let now = settings;
  // scene-variables drives this shader through patch (stage/bind.ts)
  (host as any).__mfShader = { patch: (s: Record<string, unknown>) => {
    now = { ...now, ...s }; m.update(now); } };
  document.dispatchEvent(new Event("mf:shader-ready"));
  // put away (a changed motion setting): the loop and the handle go
  return { dispose: () => { m.dispose?.(); delete (host as any).__mfShader; } };
};
export const shaderLib = make(marketingMountShader);
export const shaderExtra = make(extraMountShader);
