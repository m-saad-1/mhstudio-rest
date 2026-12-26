import { gzipSync } from "node:zlib";
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import { extname } from "node:path";
import { randomUUID } from "node:crypto";
import { pages, render } from "./src/pages.js";
import { budgets, services } from "./src/data.js";
const port = Number(process.env.PORT || 3000),
  origin = new URL(process.env.SITE_URL || "http://localhost:" + port).origin;
mkdirSync("data", { recursive: true });
const db = new DatabaseSync(process.env.INBOX || "data/inbox.sqlite");
db.exec(
  "CREATE TABLE IF NOT EXISTS inquiries(id TEXT PRIMARY KEY, created TEXT DEFAULT CURRENT_TIMESTAMP, brief TEXT NOT NULL)",
);
const insert = db.prepare("INSERT INTO inquiries(id,brief) VALUES(?,?)");
const limits = new Map();
setInterval(() => limits.clear(), 600000).unref();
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
      if (
        req.headers["sec-fetch-site"] === "cross-site" ||
        !req.headers["content-type"]?.startsWith(
          "application/x-www-form-urlencoded",
        )
      )
        return send(403, { error: "Please use the contact form." });
      const ip = req.socket.remoteAddress,
        count = limits.get(ip) || 0;
      if (count >= 10)
        return send(429, {
          error: "Please wait ten minutes before trying again.",
        });
      limits.set(ip, count + 1);
      let body = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        body += chunk;
        if (body.length > 64000)
          return send(413, { error: "Please shorten your message." });
      }
      const form = new URLSearchParams(body);
      const brief = Object.fromEntries(
        [
          "name",
          "email",
          "organization",
          "budget",
          "scope",
          "timeline",
          "details",
        ].map((k) => [k, (form.get(k) || "").trim()]),
      );
      const list = form.getAll("service");
      if (
        form.get("website") ||
        !brief.name ||
        !brief.timeline ||
        !budgets.includes(brief.budget) ||
        brief.scope.length < 10 ||
        !/^\S+@[^@\s]+\.[^@\s]+$/.test(brief.email) ||
        !list.length ||
        list.length > 3 ||
        !list.every((x) => services.some((s) => s.slug === x)) ||
        Object.entries(brief).some(
          ([k, v]) =>
            v.length > (["scope", "details"].includes(k) ? 4000 : 150),
        )
      )
        return send(422, {
          error:
            "Check your email, name, service selection, scope and timeline.",
        });
      const id = randomUUID();
      insert.run(id, JSON.stringify({ ...brief, services: list }));
      return send(201, { id });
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
