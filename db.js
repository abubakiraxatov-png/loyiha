import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import os from "node:os";
import path from "node:path";

export const VALID_HOLATLAR = ["yangi", "jarayonda", "mijoz", "rad"];

const BLOB_PATH = "arizalar.json";
const MAX_BLOB_RETRIES = 10;

function isBlobEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

function nowString() {
  return new Date().toISOString().replace("T", " ").slice(0, 19);
}

function sleepRandom() {
  const ms = Math.floor(Math.random() * 100) + 25;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function readBlobStore() {
  const result = await get(BLOB_PATH, { access: "private", useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) {
    return { data: { nextId: 1, items: [] }, etag: null };
  }
  const text = await new Response(result.stream).text();
  const parsed = text ? JSON.parse(text) : { nextId: 1, items: [] };
  return {
    data: {
      nextId: Number(parsed.nextId) || 1,
      items: Array.isArray(parsed.items) ? parsed.items : []
    },
    etag: result.blob.etag
  };
}

async function mutateBlobStore(mutator) {
  for (let attempt = 0; attempt < MAX_BLOB_RETRIES; attempt++) {
    const { data, etag } = await readBlobStore();
    const { nextData, output } = mutator(data);
    try {
      await put(BLOB_PATH, JSON.stringify(nextData), {
        access: "private",
        contentType: "application/json",
        addRandomSuffix: false,
        ...(etag ? { ifMatch: etag } : { allowOverwrite: false })
      });
      return output;
    } catch (err) {
      const isConflict =
        err instanceof BlobPreconditionFailedError ||
        err?.name === "BlobPreconditionFailedError";
      if (!isConflict || attempt === MAX_BLOB_RETRIES - 1) {
        throw err;
      }
      await sleepRandom();
    }
  }
  throw new Error("Blob yozishda urinishlar limiti tugadi");
}

let sqliteCtxPromise = null;

async function getSqliteCtx() {
  if (!sqliteCtxPromise) {
    sqliteCtxPromise = (async () => {
      const { DatabaseSync } = await import("node:sqlite");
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

      return {
        insertArizaStmt: db.prepare(
          "INSERT INTO arizalar (ism, telefon, xizmat, izoh) VALUES (?, ?, ?, ?)"
        ),
        selectArizaByIdStmt: db.prepare(
          "SELECT id, ism, telefon, xizmat, izoh, holat, yaratilgan FROM arizalar WHERE id = ?"
        ),
        selectAllArizalarStmt: db.prepare(
          "SELECT id, ism, telefon, xizmat, izoh, holat, yaratilgan FROM arizalar ORDER BY id DESC"
        ),
        selectFilteredArizalarStmt: db.prepare(`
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
        `),
        selectStatsStmt: db.prepare(
          "SELECT holat, COUNT(*) AS soni FROM arizalar GROUP BY holat"
        ),
        updateHolatStmt: db.prepare(
          "UPDATE arizalar SET holat = ? WHERE id = ?"
        ),
        deleteArizaStmt: db.prepare(
          "DELETE FROM arizalar WHERE id = ?"
        )
      };
    })();
  }
  return sqliteCtxPromise;
}

function filterAndSortItems(items, { q = "", holat = "" } = {}) {
  const cleanHolat = VALID_HOLATLAR.includes(holat) ? holat : "";
  const cleanQ = String(q ?? "").trim().toLowerCase();

  return items
    .filter((item) => {
      if (cleanHolat && item.holat !== cleanHolat) return false;
      if (!cleanQ) return true;
      return [item.ism, item.telefon, item.xizmat, item.izoh].some((val) =>
        String(val ?? "").toLowerCase().includes(cleanQ)
      );
    })
    .sort((a, b) => Number(b.id) - Number(a.id));
}

function computeStats(items) {
  const stats = { jami: 0, yangi: 0, jarayonda: 0, mijoz: 0, rad: 0 };
  for (const item of items) {
    stats.jami += 1;
    if (Object.prototype.hasOwnProperty.call(stats, item.holat)) {
      stats[item.holat] += 1;
    }
  }
  return stats;
}

export async function createAriza({ ism, telefon, xizmat = "", izoh = "" }) {
  if (isBlobEnabled()) {
    return mutateBlobStore((data) => {
      const id = data.nextId;
      const item = {
        id,
        ism,
        telefon,
        xizmat,
        izoh,
        holat: "yangi",
        yaratilgan: nowString()
      };
      return {
        nextData: { nextId: id + 1, items: [...data.items, item] },
        output: item
      };
    });
  }

  const ctx = await getSqliteCtx();
  const result = ctx.insertArizaStmt.run(ism, telefon, xizmat, izoh);
  const id = Number(result.lastInsertRowid);
  return ctx.selectArizaByIdStmt.get(id);
}

export async function getArizaById(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) return null;

  if (isBlobEnabled()) {
    const { data } = await readBlobStore();
    return data.items.find((item) => Number(item.id) === numericId) || null;
  }

  const ctx = await getSqliteCtx();
  return ctx.selectArizaByIdStmt.get(numericId) || null;
}

export async function getAllArizalar() {
  if (isBlobEnabled()) {
    const { data } = await readBlobStore();
    return filterAndSortItems(data.items);
  }

  const ctx = await getSqliteCtx();
  return ctx.selectAllArizalarStmt.all();
}

export async function listArizalar({ q = "", holat = "" } = {}) {
  if (isBlobEnabled()) {
    const { data } = await readBlobStore();
    return filterAndSortItems(data.items, { q, holat });
  }

  const ctx = await getSqliteCtx();
  const cleanHolat = VALID_HOLATLAR.includes(holat) ? holat : "";
  const cleanQ = String(q ?? "").trim();
  const like = `%${cleanQ}%`;
  return ctx.selectFilteredArizalarStmt.all(
    cleanHolat,
    cleanHolat,
    cleanQ,
    like,
    like,
    like,
    like
  );
}

export async function getArizaStats() {
  if (isBlobEnabled()) {
    const { data } = await readBlobStore();
    return computeStats(data.items);
  }

  const ctx = await getSqliteCtx();
  const stats = { jami: 0, yangi: 0, jarayonda: 0, mijoz: 0, rad: 0 };
  for (const row of ctx.selectStatsStmt.all()) {
    const count = Number(row.soni) || 0;
    stats.jami += count;
    if (Object.prototype.hasOwnProperty.call(stats, row.holat)) {
      stats[row.holat] = count;
    }
  }
  return stats;
}

export async function updateArizaHolat(id, holat) {
  if (!VALID_HOLATLAR.includes(holat)) {
    throw new Error("Noto'g'ri holat qiymati");
  }
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return null;
  }

  if (isBlobEnabled()) {
    return mutateBlobStore((data) => {
      let updatedItem = null;
      const nextItems = data.items.map((item) => {
        if (Number(item.id) === numericId) {
          updatedItem = { ...item, holat };
          return updatedItem;
        }
        return item;
      });
      return {
        nextData: { nextId: data.nextId, items: nextItems },
        output: updatedItem
      };
    });
  }

  const ctx = await getSqliteCtx();
  const result = ctx.updateHolatStmt.run(holat, numericId);
  if (result.changes === 0) return null;
  return ctx.selectArizaByIdStmt.get(numericId);
}

export async function deleteAriza(id) {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    return false;
  }

  if (isBlobEnabled()) {
    return mutateBlobStore((data) => {
      const nextItems = data.items.filter((item) => Number(item.id) !== numericId);
      const deleted = nextItems.length !== data.items.length;
      return {
        nextData: { nextId: data.nextId, items: nextItems },
        output: deleted
      };
    });
  }

  const ctx = await getSqliteCtx();
  const result = ctx.deleteArizaStmt.run(numericId);
  return result.changes > 0;
}
