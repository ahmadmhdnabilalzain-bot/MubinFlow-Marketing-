// Writes the one-file gallery: pnpm gallery <outDir>
import { buildGallery } from "./build-gallery";

console.log(await buildGallery(process.argv[2] ?? "gallery-out"));
