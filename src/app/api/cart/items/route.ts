import { NextResponse } from "next/server";
import { db } from "@/db";
import { cartItems, products, categories } from "@/db/schema";
import { eq, and } from "drizzle-orm";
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

export async function POST(request: Request) {
  try {
    const user = await requireAuth(request);
    const { productId, size, color, quantity = 1 } = await request.json();

    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, Number(productId)))
      .limit(1);

    if (!product) {
      return NextResponse.json({ success: false, message: "Product not found." }, { status: 404 });
    }
    if (product.stock < quantity) {
      return NextResponse.json(
        { success: false, message: "Requested quantity is not available." },
        { status: 400 }
      );
    }

    // Check for existing item
    const conditions = [
      eq(cartItems.userId, user.id),
      eq(cartItems.productId, Number(productId)),
    ];
    if (size) conditions.push(eq(cartItems.size, size));
    if (color) conditions.push(eq(cartItems.color, color));

    const [existing] = await db
      .select()
      .from(cartItems)
      .where(and(...conditions))
      .limit(1);

    if (existing) {
      await db
        .update(cartItems)
        .set({
          quantity: Math.min(existing.quantity + Number(quantity), product.stock),
        })
        .where(eq(cartItems.id, existing.id));
    } else {
      await db.insert(cartItems).values({
        userId: user.id,
        productId: Number(productId),
        size: size || null,
        color: color || null,
        quantity: Number(quantity),
      });
    }

    const cart = await getPopulatedCart(user.id);
    return NextResponse.json({ success: true, cart });
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Failed to add to cart.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
