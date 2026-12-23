// Local static preview server for dist/web (mirrors Cloudflare Pages headers/redirects).
// Usage: node web/dev-server.mjs [port]   (default 8137)
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "public");
const PORT = Number(process.argv[2] || process.env.PORT || 8137);
const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".glb": "model/gltf-binary",
  ".gltf": "model/gltf+json", ".bin": "application/octet-stream", ".ktx2": "image/ktx2",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp",
  ".svg": "image/svg+xml", ".ico": "image/x-icon", ".mp3": "audio/mpeg", ".wav": "audio/wav",
  ".ogg": "audio/ogg", ".wasm": "application/wasm", ".woff": "font/woff", ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8", ".ttf": "font/ttf", ".mp4": "video/mp4",
};
const HEADERS = {
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Embedder-Policy": "require-corp",
  "Cross-Origin-Resource-Policy": "same-origin",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};
const REDIRECTS = [
  [/^\/aim\/studio\/?$/, "/studio/"],
  [/^\/studio$/, "/studio/"],
  [/^\/prod-api\/api\/v1\/public\/val\/aimlab\/pw\/covers\/default-arena(?:-s)?\.jpg$/, "/local/training-range-thumb.png", 200],
];

const safe = (urlPath) => {
  const parts = decodeURIComponent(urlPath).split(/[\\/]+/).filter((x) => x && x !== "." && x !== ".." && !x.includes(":"));
  const full = path.resolve(ROOT, ...parts);
  return full === ROOT || full.startsWith(ROOT + path.sep) ? full : null;
};

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const p = url.pathname;
  for (const [re, to, status] of REDIRECTS) {
    if (re.test(p)) {
      if (status === 200) {
        const file = safe(to);
        if (file && fs.existsSync(file)) {
          res.writeHead(200, { "Content-Type": MIME[path.extname(file)] || "application/octet-stream", ...HEADERS });
          return res.end(req.method === "HEAD" ? undefined : fs.readFileSync(file));
        }
      } else {
        res.writeHead(status || 302, { Location: to, ...HEADERS });
        return res.end();
      }
    }
  }
  let file = safe(p);
  if (!file) { res.writeHead(403, HEADERS); return res.end("Forbidden"); }
  try {
    if (fs.statSync(file).isDirectory()) {
      const idx = ["index.html", "__self__"].map((n) => path.join(file, n)).find((f) => fs.existsSync(f));
      if (!idx) { res.writeHead(404, HEADERS); return res.end("Not found"); }
      file = idx;
    }
  } catch { res.writeHead(404, HEADERS); return res.end("Not found"); }
  const ext = path.extname(file).toLowerCase();
  const cache = p.endsWith("/sw.js") || p.startsWith("/api/") || p.startsWith("/_aim_lang/")
    || ext === ".html" || file.endsWith("__self__") ? "no-cache" : "public, max-age=3600";
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream", "Cache-Control": cache, ...HEADERS });
  if (req.method === "HEAD") return res.end();
  fs.createReadStream(file).pipe(res);
});

if (!fs.existsSync(path.join(ROOT, "index.html"))) {
  console.error("dist/web is missing. Run: node web/build.mjs");
  process.exit(1);
}
server.listen(PORT, "127.0.0.1", () => {
  console.log(`openVaim web preview: http://localhost:${PORT}/aim/`);
  console.log("COOP/COEP enabled (SharedArrayBuffer ready). Ctrl+C to stop.");
});

