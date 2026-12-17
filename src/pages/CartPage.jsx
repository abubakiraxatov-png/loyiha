import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Send, Settings, Trash2 } from "lucide-react";
import { useStore } from "../context/StoreContext";
import {
  getTelegramConfig,
  saveTelegramConfig,
  sendOrderToTelegram
} from "../utils/telegram";

export default function CartPage() {
  const { lang, cart, cartTotal, updateQty, removeFromCart, placeOrder, orders } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("Click / Payme");
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);
  const [tgResult, setTgResult] = useState(null);

  const initialTg = getTelegramConfig();
  const [showTgSettings, setShowTgSettings] = useState(false);
  const [tgToken, setTgToken] = useState(initialTg.token);
  const [tgChatId, setTgChatId] = useState(initialTg.chatId);
  const [tgSavedMsg, setTgSavedMsg] = useState(false);

  const currency = lang === "uz" ? "so'm" : "сум";
  const deliveryFee = cart.length ? 20000 : 0;

  const t = {
    uz: {
      title: "Savatcha va buyurtma",
      empty: "Savatchangiz hozircha bo'sh.",
      goShop: "Darsliklar do'koniga o'tish",
      checkout: "Buyurtmani rasmiylashtirish",
      name: "Ism va familiya",
      phone: "Telefon raqam",
      address: "Yetkazib berish manzili",
      payment: "To'lov usuli",
      subtotal: "Kitoblar narxi",
      delivery: "Yetkazib berish",
      total: "Jami to'lov",
      submit: "Buyurtma berish",
      submitting: "Yuborilmoqda...",
      successTitle: "Buyurtmangiz qabul qilindi!",
      successSub: "Buyurtma raqami:",
      tgSent: "Buyurtma Telegramga ham yuborildi ✓",
      tgNotConfigured: "Telegram bot ulanmagan. Pastdagi «Telegram sozlamalari» orqali bot token va chat ID kiriting.",
      tgError: "Telegramga yuborishda xatolik:",
      tgSettingsBtn: "Telegram botni ulash",
      tgSave: "Saqlash",
      tgSaved: "Saqlandi!",
      history: "So'nggi buyurtmalar"
    },
    ru: {
      title: "Корзина и оформление заказа",
      empty: "Ваша корзина пока пуста.",
      goShop: "Перейти в магазин учебников",
      checkout: "Оформление заказа",
      name: "Имя и фамилия",
      phone: "Номер телефона",
      address: "Адрес доставки",
      payment: "Способ оплаты",
      subtotal: "Стоимость книг",
      delivery: "Доставка",
      total: "Итого к оплате",
      submit: "Оформить заказ",
      submitting: "Отправка...",
      successTitle: "Ваш заказ принят!",
      successSub: "Номер заказа:",
      tgSent: "Заказ также отправлен в Telegram ✓",
      tgNotConfigured: "Telegram-бот не подключен. Укажите токен и Chat ID в «Настройках Telegram».",
      tgError: "Ошибка отправки в Telegram:",
      tgSettingsBtn: "Подключить Telegram-бот",
      tgSave: "Сохранить",
      tgSaved: "Сохранено!",
      history: "Последние заказы"
    }
  }[lang];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cart.length || submitting) return;
    setSubmitting(true);

    const order = placeOrder({ name, phone, address, payment });
    const res = await sendOrderToTelegram(order, deliveryFee);

    setConfirmedOrder(order);
    setTgResult(res);
    setName("");
    setPhone("");
    setAddress("");
    setSubmitting(false);
  };

  const handleSaveTg = (e) => {
    e.preventDefault();
    saveTelegramConfig(tgToken, tgChatId);
    setTgSavedMsg(true);
    setTimeout(() => setTgSavedMsg(false), 2000);
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <h2>{t.title}</h2>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setShowTgSettings((v) => !v)}
          >
            <Settings size={15} />
            <span>{t.tgSettingsBtn}</span>
          </button>
        </div>

        {showTgSettings && (
          <form
            onSubmit={handleSaveTg}
            style={{
              padding: "1.25rem",
              borderRadius: "12px",
              border: "1px solid var(--border)",
              background: "var(--bg-soft)",
              marginBottom: "1.75rem"
            }}
          >
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto", gap: "0.75rem", alignItems: "end" }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Bot Token (@BotFather)</label>
                <input
                  type="text"
                  placeholder="123456789:AAH..."
                  value={tgToken}
                  onChange={(e) => setTgToken(e.target.value)}
                />
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Chat ID (@userinfobot yoki guruh ID)</label>
                <input
                  type="text"
                  placeholder="123456789"
                  value={tgChatId}
                  onChange={(e) => setTgChatId(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-dark btn-sm" style={{ height: "42px" }}>
                {tgSavedMsg ? t.tgSaved : t.tgSave}
              </button>
            </div>
          </form>
        )}

        {confirmedOrder && (
          <div
            style={{
              padding: "1.5rem",
              borderRadius: "12px",
              background: "var(--accent-soft)",
              border: "1px solid var(--accent)",
              marginBottom: "2rem"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", color: "var(--accent)", fontWeight: 700 }}>
              <CheckCircle2 size={20} />
              <span>{t.successTitle}</span>
            </div>
            <p style={{ margin: "0.5rem 0 0" }}>
              {t.successSub} <strong>{confirmedOrder.id}</strong>
            </p>
            {tgResult && (
              <p style={{ margin: "0.45rem 0 0", fontSize: "0.9rem", color: tgResult.sent ? "var(--accent)" : "var(--muted)" }}>
                {tgResult.sent
                  ? t.tgSent
                  : tgResult.reason === "not_configured"
                    ? t.tgNotConfigured
                    : `${t.tgError} ${tgResult.error}`}
              </p>
            )}
          </div>
        )}

        {cart.length === 0 ? (
          <div style={{ padding: "2rem 0" }}>
            <p style={{ color: "var(--muted)" }}>{t.empty}</p>
            <Link to="/katalog" className="btn btn-primary btn-sm">
              {t.goShop}
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-list">
              {cart.map((item) => {
                const title = lang === "uz" ? item.titleUz : item.titleRu;
                return (
                  <div key={item.id} className="cart-item">
                    <div>
                      <strong style={{ display: "block" }}>{title}</strong>
                      <span style={{ fontSize: "0.85rem", color: "var(--muted)" }}>
                        {item.price.toLocaleString("ru-RU")} {currency}
                      </span>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                      <div className="qty-box">
                        <button type="button" onClick={() => updateQty(item.id, -1)}>
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button type="button" onClick={() => updateQty(item.id, 1)}>
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        style={{ border: "none", background: "none", color: "var(--muted)" }}
                        aria-label="O'chirish"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <form className="checkout-card" onSubmit={handleSubmit}>
              <h3 style={{ margin: "0 0 1rem" }}>{t.checkout}</h3>

              <div className="form-group">
                <label>{t.name}</label>
                <input
                  required
                  type="text"
                  placeholder="Azizbek Karimov"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>{t.phone}</label>
                <input
                  required
                  type="tel"
                  placeholder="+998 90 123 45 67"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>{t.address}</label>
                <input
                  required
                  type="text"
                  placeholder="Toshkent, Chilonzor tumani..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>{t.payment}</label>
                <select value={payment} onChange={(e) => setPayment(e.target.value)}>
                  <option value="Click / Payme">Click / Payme</option>
                  <option value="Naqd pul (yetkazib berishda)">Naqd pul</option>
                </select>
              </div>

              <div className="summary-row">
                <span>{t.subtotal}</span>
                <span>
                  {cartTotal.toLocaleString("ru-RU")} {currency}
                </span>
              </div>
              <div className="summary-row">
                <span>{t.delivery}</span>
                <span>
                  {deliveryFee.toLocaleString("ru-RU")} {currency}
                </span>
              </div>
              <div className="summary-total">
                <span>{t.total}</span>
                <span>
                  {(cartTotal + deliveryFee).toLocaleString("ru-RU")} {currency}
                </span>
              </div>

              <button className="btn btn-primary" type="submit" disabled={submitting} style={{ width: "100%" }}>
                <Send size={15} />
                <span>{submitting ? t.submitting : t.submit}</span>
              </button>
            </form>
          </div>
        )}

        {orders.length > 0 && (
          <div style={{ marginTop: "3rem" }}>
            <h3 style={{ marginBottom: "1rem" }}>{t.history}</h3>
            <div className="cart-list">
              {orders.map((ord) => (
                <div key={ord.id} className="cart-item">
                  <div>
                    <strong>{ord.id}</strong> — {ord.customer.name}
                    <div style={{ fontSize: "0.84rem", color: "var(--muted)" }}>
                      {ord.date} • {ord.customer.payment}
                    </div>
                  </div>
                  <strong>
                    {(ord.total + 20000).toLocaleString("ru-RU")} {currency}
                  </strong>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
