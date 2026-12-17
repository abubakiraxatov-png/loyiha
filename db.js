import { DatabaseSync } from "node:sqlite";
import os from "node:os";
import path from "node:path";

const dbDir = process.env.VERCEL ? os.tmpdir() : process.cwd();
const dbPath = path.join(dbDir, "arizalar.db");
const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS arizalar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ism TEXT NOT NULL,
    telefon TEXT NOT NULL,
    xizmat TEXT NOT NULL DEFAULT '',
    izoh TEXT NOT NULL DEFAULT '',
    holat TEXT NOT NULL DEFAULT 'yangi',
    yaratilgan TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
  );
`);

const insertArizaStmt = db.prepare(
  "INSERT INTO arizalar (ism, telefon, xizmat, izoh) VALUES (?, ?, ?, ?)"
);

const selectArizaByIdStmt = db.prepare(
  "SELECT id, ism, telefon, xizmat, izoh, holat, yaratilgan FROM arizalar WHERE id = ?"
);

export const VALID_HOLATLAR = ["yangi", "jarayonda", "mijoz", "rad"];

const selectAllArizalarStmt = db.prepare(
  "SELECT id, ism, telefon, xizmat, izoh, holat, yaratilgan FROM arizalar ORDER BY id DESC"
);

const selectFilteredArizalarStmt = db.prepare(`
  SELECT id, ism, telefon, xizmat, izoh, holat, yaratilgan
  FROM arizalar
  WHERE (? = '' OR holat = ?)
    AND (
      ? = ''
      OR ism LIKE ?
      OR telefon LIKE ?
      OR xizmat LIKE ?
      OR izoh LIKE ?
    )
  ORDER BY id DESC
`);

const selectStatsStmt = db.prepare(
  "SELECT holat, COUNT(*) AS soni FROM arizalar GROUP BY holat"
);

const updateHolatStmt = db.prepare(
  "UPDATE arizalar SET holat = ? WHERE id = ?"
);

const deleteArizaStmt = db.prepare(
  "DELETE FROM arizalar WHERE id = ?"
);

export function createAriza({ ism, telefon, xizmat = "", izoh = "" }) {
  const result = insertArizaStmt.run(ism, telefon, xizmat, izoh);
  const id = Number(result.lastInsertRowid);
  return selectArizaByIdStmt.get(id);
}

export function getArizaById(id) {
  return selectArizaByIdStmt.get(id);
}

export function getAllArizalar() {
  return selectAllArizalarStmt.all();
}

export function listArizalar({ q = "", holat = "" } = {}) {
  const cleanHolat = VALID_HOLATLAR.includes(holat) ? holat : "";
  const cleanQ = String(q ?? "").trim();
  const like = `%${cleanQ}%`;
  return selectFilteredArizalarStmt.all(
    cleanHolat,
    cleanHolat,
    cleanQ,
    like,
    like,
    like,
    like
  );
}

export function getArizaStats() {
  const stats = { jami: 0, yangi: 0, jarayonda: 0, mijoz: 0, rad: 0 };
  for (const row of selectStatsStmt.all()) {
    const count = Number(row.soni) || 0;
    stats.jami += count;
    if (Object.prototype.hasOwnProperty.call(stats, row.holat)) {
      stats[row.holat] = count;
    }
  }
  return stats;
}

export function updateArizaHolat(id, holat) {
  if (!VALID_HOLATLAR.includes(holat)) {
    throw new Error("Noto'g'ri holat qiymati");
  }
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }
  const result = updateHolatStmt.run(holat, numericId);
  if (result.changes === 0) return null;
  return selectArizaByIdStmt.get(numericId);
}

export function deleteAriza(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return false;
  }
  const result = deleteArizaStmt.run(numericId);
  return result.changes > 0;
}

export default db;
