import fs from "node:fs";
import path from "node:path";
import { checkAdminAuth } from "../lib/admin-handler.js";

export default async function handler(req, res) {
  if (!checkAdminAuth(req, res)) return;

  const adminHtmlPath = path.join(process.cwd(), "admin.html");
  const html = fs.readFileSync(adminHtmlPath, "utf8");
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(html);
}
