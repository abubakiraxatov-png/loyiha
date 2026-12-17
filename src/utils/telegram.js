const TG_STORAGE_KEY = "kitobrus_tg_config";

export function getTelegramConfig() {
  const envToken = import.meta.env.VITE_TELEGRAM_BOT_TOKEN || "";
  const envChatId = import.meta.env.VITE_TELEGRAM_CHAT_ID || "";

  if (envToken && envChatId) {
    return { token: envToken, chatId: envChatId, source: "env" };
  }

  try {
    const saved = JSON.parse(localStorage.getItem(TG_STORAGE_KEY) || "{}");
    return {
      token: saved.token || "",
      chatId: saved.chatId || "",
      source: "local"
    };
  } catch {
    return { token: "", chatId: "", source: "local" };
  }
}

export function saveTelegramConfig(token, chatId) {
  localStorage.setItem(
    TG_STORAGE_KEY,
    JSON.stringify({ token: token.trim(), chatId: chatId.trim() })
  );
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

export async function sendOrderToTelegram(order, deliveryFee = 20000) {
  const { token, chatId } = getTelegramConfig();
  if (!token || !chatId) {
    return { sent: false, reason: "not_configured" };
  }

  const itemsText = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. <b>${escapeHtml(item.titleUz)}</b> — ${item.qty} dona × ${item.price.toLocaleString("ru-RU")} so'm`
    )
    .join("\n");

  const grandTotal = (order.total + deliveryFee).toLocaleString("ru-RU");

  const text = [
    `📦 <b>Yangi buyurtma: ${escapeHtml(order.id)}</b>`,
    `📅 Sana: ${escapeHtml(order.date)}`,
    ``,
    `👤 <b>Mijoz:</b> ${escapeHtml(order.customer.name)}`,
    `📞 <b>Telefon:</b> ${escapeHtml(order.customer.phone)}`,
    `📍 <b>Manzil:</b> ${escapeHtml(order.customer.address)}`,
    `💳 <b>To'lov:</b> ${escapeHtml(order.customer.payment)}`,
    ``,
    `📚 <b>Kitoblar:</b>`,
    itemsText,
    ``,
    `🚚 Yetkazib berish: ${deliveryFee.toLocaleString("ru-RU")} so'm`,
    `💰 <b>Jami to'lov: ${grandTotal} so'm</b>`
  ].join("\n");

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML"
      })
    });

    const data = await res.json();
    if (!res.ok || !data.ok) {
      return { sent: false, reason: "api_error", error: data.description || "Telegram API xatosi" };
    }
    return { sent: true };
  } catch (err) {
    return { sent: false, reason: "network_error", error: err.message };
  }
}

export async function sendInquiryToTelegram({ name, phone, level, message }) {
  const { token, chatId } = getTelegramConfig();
  if (!token || !chatId) {
    return { sent: false, reason: "not_configured" };
  }

  const text = [
    `📝 <b>Yangi ariza (KitobRus)</b>`,
    ``,
    `👤 <b>Ism:</b> ${escapeHtml(name)}`,
    `📞 <b>Telefon:</b> ${escapeHtml(phone)}`,
    `📚 <b>Daraja:</b> ${escapeHtml(level)}`,
    message ? `💬 <b>Izoh:</b> ${escapeHtml(message)}` : null
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: "HTML"
      })
    });

    const data = await res.json();
    if (!res.ok || !data.ok) {
      return { sent: false, reason: "api_error", error: data.description || "Telegram API xatosi" };
    }
    return { sent: true };
  } catch (err) {
    return { sent: false, reason: "network_error", error: err.message };
  }
}
