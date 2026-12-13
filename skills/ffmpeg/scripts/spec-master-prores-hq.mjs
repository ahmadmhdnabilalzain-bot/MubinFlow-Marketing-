// Platform spec for check-probe-spec.mjs (a plain data object).
export default {
  "name": "ProRes 422 HQ master at 1080p, from encoding-prores-and-masters",
  "video": {
    "codec": "prores",
    "profile": "HQ",
    "pix_fmt": "yuv422p10le",
    "width": 1920,
    "height": 1080,
    "color_space": "bt709"
  },
  "audio": {
    "codec": "pcm_s24le",
    "sample_rate": 48000
  },
  "container": {
    "format_contains": "mov"
  }
};
