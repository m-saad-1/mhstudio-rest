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

// Vercel serves these files directly. Only /api/inquiries needs a function.
import { pages, render } from "./src/pages.js";
import { dirname } from "node:path";
const deployedHost =
  process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const origin = new URL(
  process.env.SITE_URL ||
    (deployedHost ? "https://" + deployedHost : "http://localhost:3000"),
).origin;
fs.cpSync("public", "dist", { recursive: true });
for (const path of pages.keys()) {
  const file = "dist" + (path === "/" ? "/index" : path) + ".html";
  fs.mkdirSync(dirname(file), { recursive: true });
  fs.writeFileSync(file, render(path, origin));
}
fs.writeFileSync(
  "dist/robots.txt",
  "User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml\n",
);
fs.writeFileSync(
  "dist/sitemap.xml",
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    [...pages.keys()]
      .filter((p) => p !== "/404")
      .map((p) => "<url><loc>" + origin + p + "</loc></url>")
      .join("") +
    "</urlset>",
);
