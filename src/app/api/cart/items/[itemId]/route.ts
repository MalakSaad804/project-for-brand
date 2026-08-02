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

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const user = await requireAuth(request);
    const { itemId } = await params;
    const { quantity } = await request.json();

    const [item] = await db
      .select()
      .from(cartItems)
      .where(eq(cartItems.id, Number(itemId)))
      .limit(1);

    if (!item || item.userId !== user.id) {
      return NextResponse.json(
        { success: false, message: "Cart item not found." },
        { status: 404 }
      );
    }

    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, item.productId))
      .limit(1);

    const newQty = Math.min(Math.max(1, Number(quantity)), product?.stock || 1);

    await db
      .update(cartItems)
      .set({ quantity: newQty })
      .where(eq(cartItems.id, Number(itemId)));

    const cart = await getPopulatedCart(user.id);
    return NextResponse.json({ success: true, cart });
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Failed to update cart.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ itemId: string }> }
) {
  try {
    const user = await requireAuth(request);
    const { itemId } = await params;

    await db.delete(cartItems).where(eq(cartItems.id, Number(itemId)));

    const cart = await getPopulatedCart(user.id);
    return NextResponse.json({ success: true, cart });
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Failed to remove from cart.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
