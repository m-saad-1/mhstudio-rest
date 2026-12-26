import { randomUUID } from "node:crypto";
import { budgets, services } from "./data.js";
const limits = new Map();
setInterval(() => limits.clear(), 600000).unref();
export async function submit(req, address, send, save) {
  if (
    req.headers["sec-fetch-site"] === "cross-site" ||
    !req.headers["content-type"]?.startsWith(
      "application/x-www-form-urlencoded",
    )
  )
    return send(403, { error: "Please use the contact form." });
  const ip = address,
    count = limits.get(ip) || 0;
  if (count >= 10)
    return send(429, {
      error: "Please wait ten minutes before trying again.",
    });
  limits.set(ip, count + 1);
  let body = "";
  req.setEncoding("utf8");
  if (typeof req.body === "string") body = req.body;
  else if (req.body && typeof req.body === "object") {
    const entries = new URLSearchParams();
    for (const [key, value] of Object.entries(req.body)) {
      for (const item of Array.isArray(value) ? value : [value])
        entries.append(key, String(item));
    }
    body = entries.toString();
  } else
    for await (const chunk of req) {
      body += chunk;
      if (body.length > 64000)
        return send(413, { error: "Please shorten your message." });
    }
  if (body.length > 64000)
    return send(413, { error: "Please shorten your message." });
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
      ([k, v]) => v.length > (["scope", "details"].includes(k) ? 4000 : 150),
    )
  )
    return send(422, {
      error: "Check your email, name, service selection, scope and timeline.",
    });
  const id = randomUUID();
  try {
    await save(id, { ...brief, services: list });
  } catch {
    return send(503, {
      error:
        "The inbox is temporarily unavailable. Your inquiry was not saved. Please try again later.",
    });
  }
  return send(201, { id });
}
