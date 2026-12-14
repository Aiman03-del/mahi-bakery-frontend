// The GitHub connector used for pushes only carries UTF-8 text, so the two
// updated PNGs travel as base64 text chunks in assets-src/ and are rebuilt
// here before every build (prebuild). Once the PNGs themselves are uploaded
// to GitHub (web UI), this script and assets-src/ can be removed.
import { readFileSync, writeFileSync, readdirSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = join(root, "assets-src");
if (!existsSync(srcDir)) process.exit(0);

const byAsset = new Map();
for (const file of readdirSync(srcDir).sort()) {
  const match = file.match(/^(.+)\.(\d+)\.b64\.txt$/);
  if (!match) continue;
  const [, asset, index] = match;
  if (!byAsset.has(asset)) byAsset.set(asset, []);
  byAsset.get(asset)[Number(index)] = readFileSync(join(srcDir, file), "utf8").trim();
}
for (const [asset, chunks] of byAsset) {
  const data = Buffer.from(chunks.join(""), "base64");
  writeFileSync(join(root, "src/assets", asset), data);
  console.log(`assembled src/assets/${asset} (${data.length} bytes)`);
}
