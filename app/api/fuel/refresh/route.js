import { refreshFuelPrices } from "@/lib/fuelRefresh";
import { timingSafeEqual } from "node:crypto";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(request) {
  const secret = process.env.FUEL_CRON_SECRET;
  const supplied = request.headers.get("x-fuel-cron-secret") || "";
  if (!secret || !supplied || Buffer.byteLength(secret) !== Buffer.byteLength(supplied) || !timingSafeEqual(Buffer.from(secret), Buffer.from(supplied))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    return Response.json(await refreshFuelPrices());
  } catch {
    return Response.json({ error: "Update failed; saved prices preserved" }, { status: 502 });
  }
}
