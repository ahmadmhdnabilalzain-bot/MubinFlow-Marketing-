// video-fx: an image-effects preset on every frame of a clip, with a
// previous-frame buffer for the moves that need one (slit scan through
// time, motion trace, tape ghosting, shutter blur; and a CRT screen).
// Output is H.264 MP4 (LEDGER 4vy,
// unit cap-video-fx).
export { decodeFrames, fitEven } from './decode';
export type { DecodeOptions } from './decode';
export { VideoEncoder } from './encode';
export type { EncodeOptions } from './encode';
export { FrameHistory } from './history';
export { VIDEO_FX_PRESETS, videoFxPreset } from './presets';
export type { StepContext, VideoFxPreset } from './presets';
export { runVideoFx } from './run';
export type { VideoFxOptions, VideoFxResult } from './run';
export { motionTrace, shutterBlur, slitScanTime, tapeGhost }
  from './temporal';
export type { SlitOptions, TraceOptions } from './temporal';
export { probeClip, VideoFxError } from './tool';
export type { ClipInfo } from './tool';
export { WEB_BLOCKS } from "./web-blocks";
