import "server-only";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import path from "node:path";

// Requires Node.js >= 22.13 and persistent writable disk on the server.
// Set FUEL_DB_PATH to a permanent absolute path outside deployments.
const DB_FILE = process.env.FUEL_DB_PATH || path.join(process.cwd(), "data", "fuel-prices.sqlite");
let db;
const allowed = ["petrol_super", "high_speed_diesel", "high_octane", "lpg", "kerosene_oil"];
export const manualFuels = ["high_octane", "lpg", "kerosene_oil"];
export function validPrice(value) {
  if (value === null || value === undefined || typeof value === "boolean" || String(value).trim() === "") return null;
  const number = Number(value);
  return Number.isFinite(number) && number > 0 && number < 100000 ? number : null;
}
function connection() {
  if (db) return db;
  fs.mkdirSync(path.dirname(DB_FILE), { recursive: true });
  db = new DatabaseSync(DB_FILE);
  db.exec(`CREATE TABLE IF NOT EXISTS fuel_prices (
    fuel TEXT PRIMARY KEY,
    price REAL NOT NULL CHECK (price > 0),
    updated_at TEXT NOT NULL,
    effective_date TEXT,
    source TEXT NOT NULL
  )`);
  return db;
}
export function getFuelPrices() {
  const rows = connection().prepare("SELECT fuel, price, updated_at, effective_date, source FROM fuel_prices").all();
  const data = {};
  for (const row of rows) if (allowed.includes(row.fuel)) data[row.fuel] = row;
  const dates = rows.map(row => row.updated_at).filter(Boolean).sort();
  return { prices: data, last_updated: dates.at(-1) || null };
}
export function savePrices(entries) {
  const database = connection();
  const statement = database.prepare(`INSERT INTO fuel_prices(fuel,price,updated_at,effective_date,source)
    VALUES(?,?,?,?,?) ON CONFLICT(fuel) DO UPDATE SET
    price=excluded.price,updated_at=excluded.updated_at,effective_date=excluded.effective_date,source=excluded.source`);
  database.exec("BEGIN IMMEDIATE");
  try {
    for (const row of entries) {
      if (!allowed.includes(row.fuel)) throw Error("Invalid fuel type");
      const price = validPrice(row.price);
      if (price === null) throw Error("Invalid fuel price");
      statement.run(row.fuel, price, row.updated_at || new Date().toISOString(), row.effective_date || null, row.source);
    }
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}
