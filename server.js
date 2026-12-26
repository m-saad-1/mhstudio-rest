import { gzipSync } from "node:zlib";
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import { extname } from "node:path";

import { pages, render } from "./src/pages.js";
import { submit } from "./src/inquiries.js";
const port = Number(process.env.PORT || 3000),
  origin = new URL(process.env.SITE_URL || "http://localhost:" + port).origin;
mkdirSync("data", { recursive: true });
const db = new DatabaseSync(process.env.INBOX || "data/inbox.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS inquiries(id TEXT PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP, brief TEXT NOT NULL)",
);
const insert = db.prepare("INSERT INTO inquiries(id,brief) VALUES(?,?)");
const compressed = new Map();
const files = new Set(readdirSync("public").map((f) => "/" + f));
const types = {
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".txt": "text/plain",
};
createServer(async (req, res) => {
  const send = (code, value, type = "application/json") => {
    res.writeHead(code, {
      "Content-Type": type,
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
      "Content-Security-Policy":
        "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
    });
    res.end(type === "application/json" ? JSON.stringify(value) : value);
  };
  try {
    const path = req.url.split("?")[0];
    if (req.method === "POST" && path === "/api/inquiries") {
      return await submit(req, req.socket.remoteAddress, send, (id, brief) =>
        insert.run(id, JSON.stringify(brief)),
      );
    }
    if (!["GET", "HEAD"].includes(req.method))
      return send(405, { error: "Method unavailable" });
    if (files.has(path)) {
      res.setHeader("Cache-Control", "public, max-age=0, must-revalidate");
      const type = types[extname(path)];
      if (type.startsWith("text/")) {
        res.setHeader("Vary", "Accept-Encoding");
        if (req.headers["accept-encoding"]?.includes("gzip")) {
          res.setHeader("Content-Encoding", "gzip");
          if (!compressed.has(path))
            compressed.set(path, gzipSync(readFileSync("public" + path)));
          return send(200, compressed.get(path), type);
        }
      }
      return send(200, readFileSync("public" + path), type);
    }
    if (path === "/robots.txt")
      return send(
        200,
        "User-agent: *\nAllow: /\nSitemap: " + origin + "/sitemap.xml",
        "text/plain",
      );
    if (path === "/sitemap.xml")
      return send(
        200,
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
          [...pages.keys()]
            .filter((x) => x != "/404")
            .map((x) => "<url><loc>" + origin + x + "</loc></url>")
            .join("") +
          "</urlset>",
        "application/xml",
      );
    const ok = pages.has(path) && path != "/404";
    send(
      ok ? 200 : 404,
      render(ok ? path : "/404", origin),
      "text/html; charset=utf-8",
    );
  } catch {
    send(500, { error: "Could not save your request. Please try again." });
  }
}).listen(port, () => console.log("MhStudio at " + origin));
