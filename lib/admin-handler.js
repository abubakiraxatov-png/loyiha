import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  VALID_HOLATLAR,
  deleteAriza,
  getArizaStats,
  listArizalar,
  updateArizaHolat
} from "../db.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

export function loadEnvFile() {
  const envPath = path.join(rootDir, ".env");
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
    const adminHtmlPath = path.join(rootDir, "admin.html");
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
