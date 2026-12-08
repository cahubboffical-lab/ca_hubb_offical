// Run from a server-side scheduler every six hours; no browser API calls.
const origin = process.env.FUEL_SITE_URL || "http://localhost:3001";
const secret = process.env.FUEL_CRON_SECRET;
if (!secret) { console.error("Missing FUEL_CRON_SECRET"); process.exit(1); }
try {
  const response = await fetch(new URL("/api/fuel/refresh",origin), {method:"POST",headers:{"x-fuel-cron-secret":secret},signal:AbortSignal.timeout(15000)});
  if (!response.ok) throw Error(`HTTP ${response.status}`);
  console.log("Fuel refresh successful", new Date().toISOString());
} catch (error) { console.error("Fuel refresh failed", error.message); process.exitCode=1; }
