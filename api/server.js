import arizaHandler from "./ariza.js";
import { handleAdminRoute } from "../lib/admin-handler.js";

export default async function handler(req, res) {
  const pathname = (req.url || "/").split("?")[0];

  if (pathname === "/api/ariza") {
    await arizaHandler(req, res);
    return;
  }

  if (await handleAdminRoute(req, res)) {
    return;
  }

  res.statusCode = 404;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify({ ok: false, error: "Yo'l topilmadi" }));
}
