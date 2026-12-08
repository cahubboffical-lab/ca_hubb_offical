import { manualFuels, savePrices, validPrice } from "@/lib/fuelStore";
import { timingSafeEqual } from "node:crypto";
export const runtime = "nodejs";
export async function POST(request) {
  const secret = process.env.FUEL_ADMIN_SECRET;
  const supplied = request.headers.get("x-fuel-admin-secret") || "";
  if (!secret || !supplied || Buffer.byteLength(secret) !== Buffer.byteLength(supplied) || !timingSafeEqual(Buffer.from(secret), Buffer.from(supplied))) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  let body;
  try { body = await request.json(); } catch { return Response.json({ error: "Invalid JSON" }, { status: 400 }); }
  if (!manualFuels.includes(body?.fuel) || validPrice(body?.price) === null) {
    return Response.json({ error: "Invalid fuel or price" }, { status: 400 });
  }
  try {
    savePrices([{ fuel: body.fuel, price: body.price, updated_at: new Date().toISOString(), source: "CA HUBB admin (manual)" }]);
    return Response.json({ success: true });
  } catch (error) {
    console.error("[CA HUBB manual fuel]", error.message);
    return Response.json({ error: "Unable to save" }, { status: 503 });
  }
}
