import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import arizaHandler from "./api/ariza.js";
import { checkAdminAuth, handleAdminRoute, loadEnvFile } from "./lib/admin-handler.js";

export { checkAdminAuth, handleAdminRoute, loadEnvFile };

loadEnvFile();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".ico": "image/x-icon"
};

function serveStaticDist(req, res) {
  const distDir = path.join(__dirname, "dist");
  const parsedUrl = new URL(req.url || "/", "http://localhost");
  const safePath = path.normalize(parsedUrl.pathname).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(distDir, safePath === "/" ? "index.html" : safePath);

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(distDir, "index.html");
  }
  if (!fs.existsSync(filePath)) {
    res.statusCode = 404;
    res.end("dist/ topilmadi. Avval npm run build bajaring.");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.statusCode = 200;
  res.setHeader("Content-Type", MIME_TYPES[ext] || "application/octet-stream");
  fs.createReadStream(filePath).pipe(res);
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isDirectRun) {
  const port = Number(process.env.PORT || 3000);
  const server = http.createServer(async (req, res) => {
    try {
      const parsedUrl = new URL(req.url || "/", "http://localhost");
      if (parsedUrl.pathname === "/api/ariza") {
        await arizaHandler(req, res);
        return;
      }
      if (await handleAdminRoute(req, res)) {
        return;
      }
      serveStaticDist(req, res);
    } catch (err) {
      res.statusCode = 500;
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ ok: false, error: err.message }));
    }
  });

  server.listen(port, () => {
    console.log(`Lokal server ishga tushdi: http://localhost:${port}`);
    console.log(`Admin panel: http://localhost:${port}/admin`);
  });
}
