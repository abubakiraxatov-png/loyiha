import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import arizaHandler from "./api/ariza.js";
import {
  VALID_HOLATLAR,
  deleteAriza,
  getArizaStats,
  listArizalar,
  updateArizaHolat
} from "./db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function loadEnvFile() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    let val = line.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile();

function safeCompare(a, b) {
  const bufA = Buffer.from(String(a), "utf8");
  const bufB = Buffer.from(String(b), "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function checkAdminAuth(req, res) {
  const expectedPassword = process.env.ADMIN_PAROL || "";
  if (!expectedPassword) {
    res.statusCode = 500;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.end("ADMIN_PAROL .env faylida belgilanmagan");
    return false;
  }

  const header = req.headers.authorization || "";
  if (header.startsWith("Basic ")) {
    const decoded = Buffer.from(header.slice(6), "base64").toString("utf8");
    const colonIdx = decoded.indexOf(":");
    if (colonIdx !== -1) {
      const user = decoded.slice(0, colonIdx);
      const pass = decoded.slice(colonIdx + 1);
      if (safeCompare(user, "admin") && safeCompare(pass, expectedPassword)) {
        return true;
      }
    }
  }

  res.statusCode = 401;
  res.setHeader("WWW-Authenticate", 'Basic realm="KitobRus Admin", charset="UTF-8"');
  res.setHeader("Content-Type", "text/plain; charset=utf-8");
  res.end("Kirish taqiqlangan. Login va parol kiriting.");
  return false;
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function escapeCsvCell(value) {
  let str = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export async function handleAdminRoute(req, res) {
  const parsedUrl = new URL(req.url || "/", "http://localhost");
  const pathname = parsedUrl.pathname;

  if (pathname === "/admin" || pathname === "/admin/" || pathname === "/admin.html") {
    if (!checkAdminAuth(req, res)) return true;
    const adminHtmlPath = path.join(__dirname, "admin.html");
    const html = fs.readFileSync(adminHtmlPath, "utf8");
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(html);
    return true;
  }

  if (!pathname.startsWith("/api/admin")) {
    return false;
  }

  if (!checkAdminAuth(req, res)) return true;

  if (pathname === "/api/admin/arizalar" && req.method === "GET") {
    const q = parsedUrl.searchParams.get("q") || "";
    const holat = parsedUrl.searchParams.get("holat") || "";
    const arizalar = await listArizalar({ q, holat });
    const stats = await getArizaStats();
    sendJson(res, 200, { ok: true, arizalar, stats });
    return true;
  }

  if (
    pathname === "/api/admin/holat" &&
    (req.method === "PATCH" || req.method === "POST")
  ) {
    let body;
    try {
      body = await readJsonBody(req);
    } catch {
      sendJson(res, 400, { ok: false, error: "Noto'g'ri JSON" });
      return true;
    }

    const holat = String(body.holat ?? "").trim();
    if (!VALID_HOLATLAR.includes(holat)) {
      sendJson(res, 400, { ok: false, error: "Noto'g'ri holat" });
      return true;
    }

    const updated = await updateArizaHolat(body.id, holat);
    if (!updated) {
      sendJson(res, 404, { ok: false, error: "Ariza topilmadi" });
      return true;
    }

    sendJson(res, 200, { ok: true, ariza: updated, stats: await getArizaStats() });
    return true;
  }

  if (
    pathname === "/api/admin/ochirish" &&
    (req.method === "DELETE" || req.method === "POST")
  ) {
    let id = parsedUrl.searchParams.get("id");
    if (!id) {
      try {
        const body = await readJsonBody(req);
        id = body.id;
      } catch {
        id = null;
      }
    }

    const deleted = await deleteAriza(id);
    if (!deleted) {
      sendJson(res, 404, { ok: false, error: "Ariza topilmadi" });
      return true;
    }

    sendJson(res, 200, { ok: true, stats: await getArizaStats() });
    return true;
  }

  if (pathname === "/api/admin/csv" && req.method === "GET") {
    const q = parsedUrl.searchParams.get("q") || "";
    const holat = parsedUrl.searchParams.get("holat") || "";
    const rows = await listArizalar({ q, holat });

    const header = ["ID", "Ism", "Telefon", "Xizmat", "Izoh", "Holat", "Yaratilgan"];
    const csvLines = [
      header.map(escapeCsvCell).join(","),
      ...rows.map((row) =>
        [
          row.id,
          row.ism,
          row.telefon,
          row.xizmat,
          row.izoh,
          row.holat,
          row.yaratilgan
        ]
          .map(escapeCsvCell)
          .join(",")
      )
    ];

    const bom = "\uFEFF";
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="arizalar.csv"'
    );
    res.end(bom + csvLines.join("\r\n"));
    return true;
  }

  sendJson(res, 404, { ok: false, error: "Yo'l topilmadi" });
  return true;
}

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
