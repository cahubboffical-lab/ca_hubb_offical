export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const response = await fetch(
      "https://admin.cahubb.com/api/fuel-prices/latest",
      {
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
        headers: { Accept: "application/json" }
      }
    );

    if (!response.ok) {
      throw new Error(`Admin HTTP ${response.status}`);
    }

    const json = await response.json();

    if (json.error !== false || !json.data) {
      throw new Error("Invalid Admin Fuel response");
    }

    const data = json.data;
    const keys = [
      "petrol_super",
      "high_octane",
      "high_speed_diesel",
      "lpg",
      "kerosene_oil"
    ];

    const prices = {};
    const updatedAt = data.created_at || null;

    for (const key of keys) {
      const price = Number(data[key]);

      if (!Number.isFinite(price) || price <= 0) {
        throw new Error(`Invalid fuel price: ${key}`);
      }

      prices[key] = {
        fuel: key,
        price,
        updated_at: updatedAt,
        effective_date: data.created_date || null,
        source: "CA HUBB Admin"
      };
    }

    return Response.json(
      { prices, last_updated: updatedAt },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Fuel Admin API error:", error.message);

    return Response.json(
      { error: "Unable to load Admin fuel prices" },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }
}