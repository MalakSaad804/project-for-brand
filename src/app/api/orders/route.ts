import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, cartItems, products } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { requireAuth } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await requireAuth(request);
    const { customerName, phone, city, address, paymentMethod = "cod", couponCode } = await request.json();

    if (!customerName || !phone || !city || !address) {
      return NextResponse.json(
        { success: false, message: "Complete shipping information is required." },
        { status: 422 }
      );
    }

    // Get cart items
    const cart = await db
      .select({
        cartItem: cartItems,
        product: products,
      })
      .from(cartItems)
      .leftJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.userId, user.id));

    if (!cart.length) {
      return NextResponse.json(
        { success: false, message: "Your cart is empty." },
        { status: 400 }
      );
    }

    const orderItems: Array<{
      productId: number;
      name: string;
      image: string;
      price: number;
      size: string | null;
      color: string | null;
      quantity: number;
    }> = [];
    let subtotal = 0;

    for (const line of cart) {
      const product = line.product;
      if (!product || product.stock < line.cartItem.quantity) {
        return NextResponse.json(
          {
            success: false,
            message: `Insufficient stock for ${product?.name || "an item"}.`,
          },
          { status: 400 }
        );
      }

      // Decrement stock
      await db
        .update(products)
        .set({ stock: sql`${products.stock} - ${line.cartItem.quantity}` })
        .where(eq(products.id, product.id));

      subtotal += product.price * line.cartItem.quantity;
      const images = product.images as Array<{ url: string }> | null;

      orderItems.push({
        productId: product.id,
        name: product.name,
        image: images?.[0]?.url || "",
        price: product.price,
        size: line.cartItem.size,
        color: line.cartItem.color,
        quantity: line.cartItem.quantity,
      });
    }

    const discount =
      String(couponCode || "").toUpperCase() === "LALOONA10"
        ? Math.round(subtotal * 0.1)
        : 0;
    const shippingCharges = subtotal >= 8000 ? 0 : 300;
    const total = subtotal - discount + shippingCharges;

    const orderNumber = `LAL-${Date.now().toString().slice(-8)}-${Math.floor(
      Math.random() * 900 + 100
    )}`;

    const [order] = await db
      .insert(orders)
      .values({
        orderNumber,
        userId: user.id,
        items: orderItems,
        shippingAddress: { customerName, phone, city, address },
        paymentMethod,
        subtotal,
        discount,
        shippingCharges,
        total,
        couponCode: discount ? "LALOONA10" : null,
      })
      .returning();

    // Clear cart
    await db.delete(cartItems).where(eq(cartItems.userId, user.id));

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Failed to place order.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
