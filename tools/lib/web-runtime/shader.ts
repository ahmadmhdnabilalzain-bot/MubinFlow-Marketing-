// The shader blocks (shader-sky ... shader-solid, shader-extra): a
// canvas behind the fallback, the settings are the block's props.
import { marketingMountShader } from "@src/shader-library/src/runtime";
import { extraMountShader } from "@src/shader-extra/src/mount";
import { layer, type Adapter } from "./core";

const make = (mount: any): Adapter => (host, props, env) => {
  const { shader, ...settings } = props;
  mount(layer(host), shader, { settings, reducedMotion: env.reducedMotion });
};
export const shaderLib = make(marketingMountShader);
export const shaderExtra = make(extraMountShader);
