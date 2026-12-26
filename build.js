import { build } from "esbuild";
import fs from "node:fs";
await build({
  entryPoints: ["src/app.js"],
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  outfile: "public/app.js",
});
fs.copyFileSync(
  "node_modules/@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2",
  "public/archivo.woff2",
);
fs.copyFileSync(
  "node_modules/@fontsource-variable/archivo/LICENSE",
  "public/archivo-license.txt",
);
fs.copyFileSync("src/style.css", "public/style.css");
