import { build, transform } from "esbuild";
import fs from "node:fs";
await build({
  entryPoints: ["src/app.js", "src/intro.js", "src/metal-worker.js"],
  bundle: true,
  minify: true,
  format: "esm",
  target: "es2022",
  splitting: true,
  outdir: "public",
  chunkNames: "[name]",
});
fs.copyFileSync(
  "node_modules/@fontsource-variable/archivo/files/archivo-latin-wght-normal.woff2",
  "public/archivo.woff2",
);
fs.copyFileSync(
  "node_modules/@fontsource-variable/archivo/LICENSE",
  "public/archivo-license.txt",
);
const style = (
  await transform(fs.readFileSync("src/style.css", "utf8"), {
    loader: "css",
    minify: true,
  })
).code;
fs.writeFileSync("public/style.css", style);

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
  fs.writeFileSync(
    file,
    render(path, origin).replace(
      '<link rel="stylesheet" href="/style.css">',
      "<style>" + style + "</style>",
    ),
  );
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
