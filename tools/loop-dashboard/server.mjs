// 로컬 서버: node server.mjs  →  http://localhost:3170
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collect } from "./collect.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3170;
const CACHE_MS = 5000;
let cached = null;

http
  .createServer((req, res) => {
    let url;
    try { url = new URL(req.url, "http://localhost"); } catch { res.writeHead(400).end(); return; }
    if (url.pathname === "/") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(fs.readFileSync(path.join(HERE, "dashboard.html")));
    } else if (url.pathname === "/api/sessions") {
      try {
        if (!cached || Date.now() - cached.at > CACHE_MS) cached = { at: Date.now(), body: JSON.stringify(collect()) };
        res.writeHead(200, { "content-type": "application/json; charset=utf-8" });
        res.end(cached.body);
      } catch (e) {
        res.writeHead(500, { "content-type": "application/json; charset=utf-8" });
        res.end(JSON.stringify({ error: String(e) }));
      }
    } else {
      res.writeHead(404).end();
    }
  })
  .listen(PORT, "127.0.0.1", () => console.log(`루프 비용 대시보드: http://localhost:${PORT}`));
