// Rung one: WebGPU. Positions live in a storage buffer that a compute
// pass updates and a render pass reads; nothing returns to the CPU
// per frame.
import { initialState, pack } from "./sim";
import type { Frame, Runner, Start } from "./types";
import { COMPUTE, RENDER } from "./wgsl";

// Wraps pipeline creation so a bad shader becomes an error here, and
// the ladder moves on, instead of a silent blank canvas.
async function checked<T>(d: GPUDevice, make: () => T): Promise<T> {
  d.pushErrorScope("validation");
  const out = make();
  const err = await d.popErrorScope();
  if (err) throw new Error("WebGPU validation: " + err.message);
  return out;
}

export const startWebgpu: Start = async (canvas, count, aspect, onLost) => {
  const gpu = navigator.gpu;
  const adapter = await gpu.requestAdapter();
  if (!adapter) throw new Error("no WebGPU adapter");
  const device = await adapter.requestDevice();
  let gone = false;
  void device.lost.then((i) => {
    if (!gone) onLost(`${i.reason}: ${i.message}`);
  });
  const ctx = canvas.getContext("webgpu");
  if (!ctx) throw new Error("no webgpu canvas context");
  const format = gpu.getPreferredCanvasFormat();
  ctx.configure({ device, format, alphaMode: "premultiplied" });
  const parts = await build(device, format, count, aspect);
  let h = canvas.height, busy = 0;
  const run = (f: Frame, active: number): boolean => {
    if (busy >= 1) return false;   // skip while the last one is unresolved
    busy++;
    draw(device, ctx, parts, f, active, h);
    void device.queue.onSubmittedWorkDone().then(() => { busy--; });
    return true;
  };
  return {
    rung: "webgpu",
    resize: (_w, nh) => { h = nh; },
    frame: run,
    readback: (n) => read(device, parts.state, n),
    dispose: () => { gone = true; parts.state.destroy();
      parts.uniform.destroy(); device.destroy(); },
  } satisfies Runner;
};

interface Parts {
  state: GPUBuffer; uniform: GPUBuffer;
  compute: GPUComputePipeline; render: GPURenderPipeline;
  cGroup: GPUBindGroup; rGroup: GPUBindGroup;
}

async function build(d: GPUDevice, format: GPUTextureFormat, n: number,
  aspect: number): Promise<Parts> {
  const state = d.createBuffer({ size: n * 16, mappedAtCreation: true,
    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC });
  new Float32Array(state.getMappedRange()).set(initialState(n, aspect, 1));
  state.unmap();
  const uniform = d.createBuffer({ size: 48,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const { compute, render } = await checked(d, () => pipelines(d, format));
  const bind = (p: GPUComputePipeline | GPURenderPipeline) =>
    d.createBindGroup({ layout: p.getBindGroupLayout(0), entries: [
      { binding: 0, resource: { buffer: state } },
      { binding: 1, resource: { buffer: uniform } }] });
  return { state, uniform, compute, render,
    cGroup: bind(compute), rGroup: bind(render) };
}

function pipelines(d: GPUDevice, format: GPUTextureFormat) {
  const cm = d.createShaderModule({ code: COMPUTE });
  const rm = d.createShaderModule({ code: RENDER });
  const add: GPUBlendComponent = { srcFactor: "src-alpha",
    dstFactor: "one", operation: "add" };
  const keep: GPUBlendComponent = { srcFactor: "one", dstFactor: "one",
    operation: "add" };
  return {
    compute: d.createComputePipeline({ layout: "auto",
      compute: { module: cm, entryPoint: "main" } }),
    render: d.createRenderPipeline({ layout: "auto",
      vertex: { module: rm, entryPoint: "vs" },
      fragment: { module: rm, entryPoint: "fs", targets: [
        { format, blend: { color: add, alpha: keep } }] },
      primitive: { topology: "triangle-list" } }),
  };
}

function draw(d: GPUDevice, ctx: GPUCanvasContext, p: Parts, f: Frame,
  active: number, h: number): void {
  d.queue.writeBuffer(p.uniform, 0, pack(f, active, h));
  const enc = d.createCommandEncoder();
  const c = enc.beginComputePass();
  c.setPipeline(p.compute);
  c.setBindGroup(0, p.cGroup);
  c.dispatchWorkgroups(Math.ceil(active / 64));
  c.end();
  const r = enc.beginRenderPass({ colorAttachments: [{
    view: ctx.getCurrentTexture().createView(),
    clearValue: { r: 0, g: 0, b: 0, a: 0 },
    loadOp: "clear", storeOp: "store" }] });
  r.setPipeline(p.render);
  r.setBindGroup(0, p.rGroup);
  r.draw(6, active);
  r.end();
  d.queue.submit([enc.finish()]);
}

async function read(d: GPUDevice, src: GPUBuffer, n: number):
  Promise<Float32Array> {
  const bytes = n * 16;
  const stage = d.createBuffer({ size: bytes,
    usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST });
  const enc = d.createCommandEncoder();
  enc.copyBufferToBuffer(src, 0, stage, 0, bytes);
  d.queue.submit([enc.finish()]);
  await stage.mapAsync(GPUMapMode.READ);
  const out = new Float32Array(stage.getMappedRange().slice(0));
  stage.destroy();
  return out;
}
