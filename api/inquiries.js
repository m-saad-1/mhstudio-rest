import { put } from "@vercel/blob";
import { submit } from "../src/inquiries.js";

async function store(id, brief) {
  await put(
    "inquiries/" + id + ".json",
    JSON.stringify({ id, created: new Date().toISOString(), brief }),
    {
      access: "private",
      contentType: "application/json",
      allowOverwrite: false,
    },
  );
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const send = (status, result) => {
    res.writeHead(status, { "Content-Type": "application/json" });
    res.end(JSON.stringify(result));
  };
  if (req.method !== "POST") return send(405, { error: "POST required." });
  const address =
    req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress;
  return submit(req, address, send, store);
}
