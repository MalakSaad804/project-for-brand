import { NextResponse } from "next/server";
import { db } from "@/db";
import { reviews, users, products } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET() {
  try {
    const result = await db
      .select({
        review: reviews,
        userName: users.name,
        productName: products.name,
        productSlug: products.slug,
        productImages: products.images,
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.userId, users.id))
      .leftJoin(products, eq(reviews.productId, products.id))
      .orderBy(desc(reviews.createdAt))
      .limit(40);

    return NextResponse.json({
      success: true,
      reviews: result.map((r) => ({
        ...r.review,
        user: { name: r.userName },
        product: { name: r.productName, slug: r.productSlug, images: r.productImages },
      })),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch reviews.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
