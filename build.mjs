// Single-HTML publish pipeline.
// Bundles src/main.tsx into one IIFE, inlines it into a minimal HTML template,
// writes dist/prisoner-escaper.html. Stamps the build with a short git rev as a nonce.

import * as esbuild from "esbuild";
import { execSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const gitRev = (() => {
  try {
    return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] })
      .toString()
      .trim();
  } catch {
    return "unversioned";
  }
})();

const result = await esbuild.build({
  entryPoints: ["src/main.tsx"],
  bundle: true,
  minify: true,
  format: "iife",
  platform: "browser",
  target: ["es2020"],
  jsx: "automatic",
  define: {
    "process.env.NODE_ENV": '"production"',
    __BUILD_NONCE__: JSON.stringify(gitRev),
  },
  write: false,
  outdir: "dist-tmp",
  logLevel: "info",
});

const bundle = result.outputFiles[0];
if (!bundle) {
  throw new Error("esbuild produced no output file");
}
const js = bundle.text;

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Prisoner Escaper</title>
    <meta name="build-nonce" content="${gitRev}" />
    <style>
      html, body, #root { height: 100%; margin: 0; }
      body { background: #0b0d10; color: #e6e6e6; font-family: ui-sans-serif, system-ui, sans-serif; }
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script>${js}</script>
  </body>
</html>
`;

mkdirSync("dist", { recursive: true });
const outPath = join("dist", "prisoner-escaper.html");
writeFileSync(outPath, html);

const bytes = Buffer.byteLength(html, "utf8");
const kb = (bytes / 1024).toFixed(1);
console.log(`\n  published ${outPath}  (${kb} KB, rev ${gitRev})\n`);
