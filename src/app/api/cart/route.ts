import { NextResponse } from "next/server";
import { db } from "@/db";
import { cartItems, products, categories } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";

async function getPopulatedCart(userId: number) {
  const items = await db
    .select({
      cartItem: cartItems,
      product: products,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(cartItems)
    .leftJoin(products, eq(cartItems.productId, products.id))
    .leftJoin(categories, eq(products.categoryId, categories.id))
    .where(eq(cartItems.userId, userId));

  return {
    items: items.map((i) => ({
      id: i.cartItem.id,
      size: i.cartItem.size,
      color: i.cartItem.color,
      quantity: i.cartItem.quantity,
      product: i.product
        ? {
            ...i.product,
            category: i.categoryName
              ? { name: i.categoryName, slug: i.categorySlug }
              : null,
          }
        : null,
    })),
  };
}

export async function GET(request: Request) {
  try {
    const user = await requireAuth(request);
    const cart = await getPopulatedCart(user.id);
    return NextResponse.json({ success: true, cart });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ success: false, message: "Failed to get cart." }, { status: 500 });
  }
}
