// Higgsfield's models as data: one row for each workflow its pages for
// developers list (https://docs.higgsfield.ai/docs/models/), read on
// 2026-12-06. A row holds what the model's own page says: its kind,
// the request fields the adapter fills, the sizes, ratios, lengths,
// the references it takes and whether it makes sound. A field the page
// does not give is absent: not found. `needs` lists a required field
// the sheet cannot fill, and so the adapter refuses the row.
import type { HfModel } from "./hf-types";

const P = "https://docs.higgsfield.ai/docs/models/";

export const HF_PICTURES: readonly HfModel[] = [
  { id: "alibaba/qwen-image-3/edit", name: "Qwen Image 3: Edit images",
    kind: "picture-edit", page: P + "qwen-image-3/edit.md", f: {
    prompt: "prompt", res: "resolution", ratio: "aspect_ratio", seed: "seed",
    pics: "image_urls" }, res: ["1k", "2k"], ratios: ["1:1", "2:3", "3:2",
    "3:4", "4:3", "7:9", "9:7", "9:16", "16:9", "21:9"], snd: "none",
    pics: 3, videos: 0, audios: 0 },
  { id: "alibaba/qwen-image-3/text-to-image",
    name: "Qwen Image 3: Text to image", kind: "picture",
    page: P + "qwen-image-3/text-to-image.md", f: { prompt: "prompt",
    res: "resolution", ratio: "aspect_ratio", seed: "seed" }, res: ["1k", "2k"
   ], ratios: ["1:1", "2:3", "3:2", "3:4", "4:3", "7:9", "9:7", "9:16",
    "16:9", "21:9"], snd: "none", pics: 0, videos: 0, audios: 0 },
  { id: "higgsfield-ai/soul/cinema", name: "SOUL Cinema: Text to image",
    kind: "picture", page: P + "soul-cinema/generate.md", f: {
    prompt: "prompt", res: "resolution", ratio: "aspect_ratio", seed: "seed"
    }, res: ["720p", "1080p"], ratios: ["9:16", "16:9", "4:3", "3:4", "1:1",
    "2:3", "3:2"], snd: "none", pics: 0, videos: 0, audios: 0 },
  { id: "higgsfield-ai/soul/standard", name: "SOUL: Text to image",
    kind: "picture", page: P + "soul-standard/generate.md", f: {
    prompt: "prompt", res: "resolution", ratio: "aspect_ratio", seed: "seed"
    }, res: ["720p", "1080p"], ratios: ["9:16", "16:9", "4:3", "3:4", "1:1",
    "2:3", "3:2"], snd: "none", pics: 0, videos: 0, audios: 0 },
  { id: "higgsfield-ai/soul/v2/standard", name: "SOUL V2: Text to image",
    kind: "picture", page: P + "soul-2/generate.md", f: { prompt: "prompt",
    res: "resolution", ratio: "aspect_ratio", seed: "seed" }, res: ["720p",
    "1080p"], ratios: ["9:16", "16:9", "4:3", "3:4", "1:1", "2:3", "3:2"],
    snd: "none", pics: 0, videos: 0, audios: 0 },
  { id: "higgsfield/ads-studio/v1.0", name: "Ads Studio: Generate ads",
    kind: "picture", page: P + "ads-studio/generate.md", f: {
    prompt: "prompt", ratio: "aspect_ratio", pics: "image_urls" }, ratios: [
    "1:1", "4:5", "5:4", "16:9", "9:16", "4:3", "3:4", "21:9", "3:2", "2:3",
    "2:1", "1:2", "3:1", "1:3"], snd: "none", pics: 10, videos: 0, audios: 0
    },
  { id: "ideogram/v4.0", name: "Ideogram 4.0: Generate", kind: "picture",
    page: P + "ideogram-4/generate.md", f: { prompt: "prompt",
    ratio: "aspect_ratio", first: "image_url" }, ratios: ["1:1", "1:2", "2:1",
    "2:3", "3:2", "4:5", "5:4", "9:16", "16:9", "5:8", "8:5", "3:4", "4:3",
    "9:22", "22:9", "9:23", "23:9", "3:8", "8:3", "5:12", "12:5", "1:3", "3:1"
   ], snd: "none", pics: 1, videos: 0, audios: 0 },
  { id: "marketing-studio/image", name: "Marketing Studio Image: 2.0 Alpha",
    kind: "picture", page: P + "marketing-studio-image/generate-and-edit.md",
    f: { prompt: "prompt", res: "resolution", ratio: "aspect_ratio",
    pics: "image_urls" }, res: ["1k", "2k", "4k"], ratios: ["auto", "1:1",
    "3:2", "2:3", "4:3", "3:4", "16:9", "9:16", "21:9"], snd: "none",
    pics: 16, videos: 0, audios: 0 },
  { id: "marketing-studio/image/flare",
    name: "Marketing Studio Image: 2.5 Flare", kind: "picture",
    page: P + "marketing-studio-image/flare.md", f: { prompt: "prompt",
    res: "resolution", ratio: "aspect_ratio", pics: "image_urls" }, res: [
    "1k", "2k", "4k"], ratios: ["auto", "1:1", "3:2", "2:3", "4:3", "3:4",
    "16:9", "9:16", "21:9"], snd: "none", pics: 16, videos: 0, audios: 0 },
  { id: "marketing-studio/image/sunburst",
    name: "Marketing Studio Image: 2.5 Sunburst", kind: "picture",
    page: P + "marketing-studio-image/sunburst.md", f: { prompt: "prompt",
    res: "resolution", ratio: "aspect_ratio", pics: "image_urls" }, res: [
    "1k", "2k", "4k"], ratios: ["auto", "1:1", "3:2", "2:3", "4:3", "3:4",
    "16:9", "9:16", "21:9"], snd: "none", pics: 16, videos: 0, audios: 0 },
  { id: "recraft/v4.1/pro/text-to-image",
    name: "Recraft V4.1 Pro: Text to image", kind: "picture",
    page: P + "recraft-v4-1-pro/generate.md", f: { prompt: "prompt",
    res: "resolution", ratio: "aspect_ratio" }, res: ["2k"], ratios: ["1:1",
    "2:1", "1:2", "3:2", "2:3", "4:3", "3:4", "5:4", "4:5", "6:10", "14:10",
    "10:14", "16:9", "9:16"], snd: "none", pics: 0, videos: 0, audios: 0 },
  { id: "recraft/v4.1/text-to-image", name: "Recraft V4.1: Text to image",
    kind: "picture", page: P + "recraft-v4-1/text-to-image.md", f: {
    prompt: "prompt", res: "resolution", ratio: "aspect_ratio" }, res: ["1k"
   ], ratios: ["1:1", "2:1", "1:2", "3:2", "2:3", "4:3", "3:4", "5:4", "4:5",
    "6:10", "14:10", "10:14", "16:9", "9:16"], snd: "none", pics: 0,
    videos: 0, audios: 0 },
  { id: "recraft/v4.1/utility/pro/text-to-image",
    name: "Recraft V4.1 Utility Pro: Text to image", kind: "picture",
    page: P + "recraft-v4-1-utility-pro/text-to-image.md", f: {
    prompt: "prompt", res: "resolution", ratio: "aspect_ratio" }, res: ["2k"
   ], ratios: ["1:1", "2:1", "1:2", "3:2", "2:3", "4:3", "3:4", "5:4", "4:5",
    "6:10", "14:10", "10:14", "16:9", "9:16"], snd: "none", pics: 0,
    videos: 0, audios: 0 },
  { id: "recraft/v4.1/utility/text-to-image",
    name: "Recraft V4.1 Utility: Text to image", kind: "picture",
    page: P + "recraft-v4-1-utility/text-to-image.md", f: { prompt: "prompt",
    res: "resolution", ratio: "aspect_ratio" }, res: ["1k"], ratios: ["1:1",
    "2:1", "1:2", "3:2", "2:3", "4:3", "3:4", "5:4", "4:5", "6:10", "14:10",
    "10:14", "16:9", "9:16"], snd: "none", pics: 0, videos: 0, audios: 0 },
  { id: "xai/grok-imagine-image-2.0",
    name: "Grok Image 2.0: Generate and edit", kind: "picture",
    page: P + "grok-image-2/generate-and-edit.md", f: { prompt: "prompt",
    res: "resolution", ratio: "aspect_ratio", pics: "image_urls" }, res: [
    "1k", "2k"], ratios: ["auto", "1:1", "1:2", "2:1", "3:2", "2:3", "4:3",
    "3:4", "16:9", "9:16"], snd: "none", pics: 10, videos: 0, audios: 0 },
  { id: "z-image/turbo", name: "Z-Image Turbo: Generate", kind: "picture",
    page: P + "z-image-turbo/generate.md", f: { prompt: "prompt",
    res: "resolution", ratio: "aspect_ratio", seed: "seed" }, res: ["1k", "2k"
   ], ratios: ["1:1", "2:3", "3:2", "3:4", "4:3", "7:9", "9:7", "9:16",
    "16:9", "21:9"], snd: "none", pics: 0, videos: 0, audios: 0 },
  { id: "higgsfield/soul-id/create-character",
    name: "Soul ID: Create character", kind: "train",
    page: P + "soul-id/create-character.md", f: { }, snd: "none", pics: 0,
    videos: 0, audios: 0, needs: ["name", "input_images"] },
];
