// CA HUBB fuel maintenance: server-side only. Never embeds prices.
// Node.js >= 22.13; reads existing .env for FUEL_DB_PATH.
const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const root = path.resolve(__dirname, '..');
const envFile = path.join(root, '.env');
const env = {};
if (fs.existsSync(envFile)) {
  for (const line of fs.readFileSync(envFile, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^(['"])(.*)\1$/, '$2');
  }
}
const dbFile = env.FUEL_DB_PATH || path.join(root, 'data', 'fuel-prices.sqlite');
const apiUrl = 'https://api2.autoones.com/api/fuel-prices';
function validPrice(p) {
  if (p === null || p === undefined || typeof p === 'boolean' || String(p).trim() === '') return null;
  const n = Number(p);
  return Number.isFinite(n) && n > 0 && n < 100000 ? n : null;
}
async function main() {
  const response = await fetch(apiUrl, {cache:'no-store', signal:AbortSignal.timeout(20000)});
  if (!response.ok) throw Error('AutoOnes HTTP ' + response.status);
  const payload = await response.json();
  if (!Array.isArray(payload?.prices)) throw Error('Missing API prices array');
  const items = [['petrol','petrol_super'],['diesel','high_speed_diesel']].map(([slug,fuel])=> {
    const item = payload.prices.find(x => x?.slug === slug);
    const price = validPrice(item?.price_pkr);
    if (price === null) throw Error('Invalid ' + slug + ' price; previously saved data retained');
    return {fuel, price, effective_date: typeof item.effective_date === 'string' ? item.effective_date : null};
  });
  fs.mkdirSync(path.dirname(dbFile), {recursive:true});
  const db = new DatabaseSync(dbFile);
  try {
    db.exec(`CREATE TABLE IF NOT EXISTS fuel_prices (
      fuel TEXT PRIMARY KEY, price REAL NOT NULL CHECK(price>0), updated_at TEXT NOT NULL,
      effective_date TEXT, source TEXT NOT NULL
    )`);
    const stmt=db.prepare(`INSERT INTO fuel_prices(fuel,price,updated_at,effective_date,source)
      VALUES(?,?,?,?,?) ON CONFLICT(fuel) DO UPDATE SET
      price=excluded.price, updated_at=excluded.updated_at,
      effective_date=excluded.effective_date, source=excluded.source`);
    db.exec('BEGIN IMMEDIATE');
    try {
      for (const entry of items) stmt.run(entry.fuel, entry.price, new Date().toISOString(), entry.effective_date, 'OGRA via AutoOnes');
      db.exec('COMMIT');
    } catch (e) { db.exec('ROLLBACK'); throw e; }
  } finally { db.close(); }
  for (const x of items) console.log(x.fuel + ': PKR ' + x.price.toFixed(2) + ' / litre');
  console.log('Saved successfully. Refresh localhost:3002 in browser.');
}
main().catch(e=> {console.error('Fuel refresh failed:',e.message); process.exitCode=1;});