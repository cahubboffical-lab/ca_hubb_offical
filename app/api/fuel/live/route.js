import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const response = await fetch(
      "https://oilprices.pk/api/latest",
      {
        cache: "no-store",
        headers: {
          Accept: "application/json"
        }
      }
    );

    if (!response.ok) {
      throw new Error("External API HTTP " + response.status);
    }

    const data = await response.json();

    if (!Array.isArray(data.products)) {
      throw new Error("Invalid products response");
    }

    const fuels = [
      ["Petrol (Super)", "Motor Spirit (Petrol)", "litre"],
      ["High Speed Diesel", "High Speed Diesel (HSD)", "litre"],
      ["LPG", "Liquefied Petroleum Gas (LPG)", "kg"],
      ["Kerosene Oil", "Superior Kerosene Oil (SKO)", "litre"]
    ];

    const products = fuels.map(([name, product, unit]) => {
      const item = data.products.find(p => p.product === product);

      if (!item || !Number.isFinite(Number(item.pricePkr)) ||
          Number(item.pricePkr) <= 0 || item.unit !== unit) {
        throw new Error("Invalid fuel data: " + name);
      }

      return {
        name,
        price: Number(item.pricePkr),
        unit
      };
    });

    return NextResponse.json({
      success: true,
      source: "OilPrices.pk",
      effectiveDate: data.effectiveDate,
      products
    });

  } catch (error) {
    console.error("FUEL API ERROR:", error);

    return NextResponse.json({
      success: false,
      message: "Fuel prices temporarily unavailable",
      detail: process.env.NODE_ENV === "development"
        ? error.message
        : undefined
    }, { status: 503 });
  }
}
