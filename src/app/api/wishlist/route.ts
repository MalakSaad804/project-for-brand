import { NextResponse } from "next/server";
import { db } from "@/db";
import { wishlistItems, products, categories } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const user = await requireAuth(request);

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
    return NextResponse.json(
      { success: false, message: "Failed to fetch wishlist." },
      { status: 500 }
    );
  }
}
