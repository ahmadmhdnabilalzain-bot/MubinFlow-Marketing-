import { resolve } from "node:path";
import { buildGallery } from "./build-gallery";

const out = process.argv[2] ?? resolve(process.cwd(), ".gallery");
console.log(await buildGallery(out));
