import { NextResponse } from "next/server";
import { db } from "@/db";
import { reviews, products, users } from "@/db/schema";
import { eq, avg, count, and } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await requireAuth(request);
    const { slug } = await params;
    const productId = Number(slug);
    const body = await request.json();

    if (!body.rating || body.rating < 1 || body.rating > 5) {
      return NextResponse.json(
        { success: false, message: "Rating must be between 1 and 5." },
        { status: 422 }
      );
    }
    if (!body.comment || body.comment.trim().length < 3) {
      return NextResponse.json(
        { success: false, message: "Comment must be at least 3 characters." },
        { status: 422 }
      );
    }

    // Check product exists
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    // Upsert review
    const [existing] = await db
      .select()
      .from(reviews)
      .where(and(eq(reviews.userId, user.id), eq(reviews.productId, productId)))
      .limit(1);

    let review;
    if (existing) {
      [review] = await db
        .update(reviews)
        .set({
          rating: Number(body.rating),
          comment: body.comment.trim(),
          updatedAt: new Date(),
        })
        .where(eq(reviews.id, existing.id))
        .returning();
    } else {
      [review] = await db
        .insert(reviews)
        .values({
          userId: user.id,
          productId,
          rating: Number(body.rating),
          comment: body.comment.trim(),
        })
        .returning();
    }

    // Update product aggregate
    const [stats] = await db
      .select({
        avgRating: avg(reviews.rating),
        totalReviews: count(),
      })
      .from(reviews)
      .where(eq(reviews.productId, productId));

    await db
      .update(products)
      .set({
        rating: String(Number(Number(stats.avgRating || 0).toFixed(1))),
        reviewCount: Number(stats.totalReviews) || 0,
        updatedAt: new Date(),
      })
      .where(eq(products.id, productId));

    return NextResponse.json({ success: true, review }, { status: 201 });
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Failed to submit review.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
