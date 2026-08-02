import { NextResponse } from "next/server";
import { db } from "@/db";
import { wishlistItems, products, categories } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await requireAuth(request);
    const { productId } = await request.json();

    const [existing] = await db
      .select()
      .from(wishlistItems)
      .where(
        and(
          eq(wishlistItems.userId, user.id),
          eq(wishlistItems.productId, Number(productId))
        )
      )
      .limit(1);

    if (existing) {
      await db.delete(wishlistItems).where(eq(wishlistItems.id, existing.id));
    } else {
      await db.insert(wishlistItems).values({
        userId: user.id,
        productId: Number(productId),
      });
    }

    // Return updated wishlist
    const items = await db
      .select({
        wishlistItem: wishlistItems,
        product: products,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(wishlistItems)
      .leftJoin(products, eq(wishlistItems.productId, products.id))
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(wishlistItems.userId, user.id));

    const wishlistProducts = items
      .filter((i) => i.product)
      .map((i) => ({
        ...i.product!,
        category: i.categoryName
          ? { name: i.categoryName, slug: i.categorySlug }
          : null,
      }));

    return NextResponse.json({
      success: true,
      wishlist: { products: wishlistProducts },
    });
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Failed to toggle wishlist.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
