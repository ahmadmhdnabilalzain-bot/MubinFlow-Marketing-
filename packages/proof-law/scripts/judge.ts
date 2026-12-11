// Runs site-judge on the home page and on the article page.
import { judge, serve } from "../../site-judge/src/index";
import { buildSite } from "./build";

const out = process.argv[2] ?? "../../.cache/proof-law";
const dir = await buildSite();
const home = await judge({ dir, out: `${out}/home` });
console.log("home", home.source);
const srv = await serve(dir);
try {
  const art = await judge({ url: `${srv.url}insights/supply-agreements.html`,
    out: `${out}/article` });
  console.log("article", art.source);
} finally { await srv.close(); }
