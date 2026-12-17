import { createAriza } from "../db.js";

function escapeHtml(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") {
    return req.body;
  }
  if (typeof req.body === "string") {
    return JSON.parse(req.body || "{}");
  }
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(payload));
}

async function notifyTelegram(ariza) {
  const token = process.env.TELEGRAM_BOT_TOKEN || process.env.VITE_TELEGRAM_BOT_TOKEN || "";
  const chatId = process.env.TELEGRAM_CHAT_ID || process.env.VITE_TELEGRAM_CHAT_ID || "";

  if (!token || !chatId) {
    return { sent: false, reason: "not_configured" };
  }

  const lines = [
    `📝 <b>Yangi ariza #${ariza.id} (KitobRus)</b>`,
    "",
    `👤 <b>Ism:</b> ${escapeHtml(ariza.ism)}`,
    `📞 <b>Telefon:</b> ${escapeHtml(ariza.telefon)}`,
    ariza.xizmat ? `📚 <b>Xizmat / Daraja:</b> ${escapeHtml(ariza.xizmat)}` : null,
    ariza.izoh ? `💬 <b>Izoh:</b> ${escapeHtml(ariza.izoh)}` : null,
    `🕒 <b>Sana:</b> ${escapeHtml(ariza.yaratilgan)}`
  ].filter(Boolean);

  try {
    const response = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: lines.join("\n"),
        parse_mode: "HTML"
      })
    });
    const data = await response.json();
    if (!response.ok || !data.ok) {
      return { sent: false, reason: "api_error", error: data.description || "Telegram API xatosi" };
    }
    return { sent: true };
  } catch (err) {
    return { sent: false, reason: "network_error", error: err.message };
  }
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return sendJson(res, 405, { ok: false, error: "Method Not Allowed" });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    return sendJson(res, 400, { ok: false, error: "Noto'g'ri JSON ma'lumot" });
  }

  const ism = String(body.ism ?? body.name ?? "").trim();
  const telefon = String(body.telefon ?? body.phone ?? "").trim();
  const xizmat = String(body.xizmat ?? body.level ?? body.service ?? "").trim();
  const izoh = String(body.izoh ?? body.message ?? "").trim();

  if (!ism || !telefon) {
    return sendJson(res, 400, { ok: false, error: "Ism va telefon raqam majburiy" });
  }

  // Avval bazaga (Blob yoki SQLite) saqlanadi; Telegram xatosi saqlashga ta'sir qilmaydi.
  const ariza = await createAriza({ ism, telefon, xizmat, izoh });
  const telegram = await notifyTelegram(ariza);

  return sendJson(res, 201, {
    ok: true,
    id: ariza.id,
    ariza,
    telegram
  });
}
