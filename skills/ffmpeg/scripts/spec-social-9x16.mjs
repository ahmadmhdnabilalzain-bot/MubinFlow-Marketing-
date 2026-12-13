// Platform spec for check-probe-spec.mjs (a plain data object).
export default {
  "name": "vertical social master, from the platform-specs quick reference",
  "video": {
    "codec": "h264",
    "pix_fmt": "yuv420p",
    "width": 1080,
    "height": 1920,
    "fps": {
      "min": 23,
      "max": 60
    },
    "color_space": "bt709"
  },
  "audio": {
    "codec": "aac",
    "sample_rate": 48000,
    "channels": [
      1,
      2
    ]
  },
  "container": {
    "format_contains": "mp4"
  }
};
