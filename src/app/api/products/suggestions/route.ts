import { NextResponse } from "next/server";
import { db } from "@/db";
import { products } from "@/db/schema";
import { ilike } from "drizzle-orm";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const q = (url.searchParams.get("q") || "").trim();

    if (!q || q.length < 2) {
      return NextResponse.json({ success: true, products: [] });
    }

    const result = await db
      .select({
        id: products.id,
        name: products.name,
        slug: products.slug,
        price: products.price,
        images: products.images,
      })
      .from(products)
      .where(ilike(products.name, `%${q}%`))
      .limit(6);

    return NextResponse.json({ success: true, products: result });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch suggestions.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
