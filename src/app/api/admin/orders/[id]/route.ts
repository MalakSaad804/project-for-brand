import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin(request);
    void admin;
    const { id } = await params;
    const { orderStatus } = await request.json();

    const allowed = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];
    if (!allowed.includes(orderStatus)) {
      return NextResponse.json(
        { success: false, message: "Invalid order status." },
        { status: 422 }
      );
    }

    const [order] = await db
      .update(orders)
      .set({ orderStatus, updatedAt: new Date() })
      .where(eq(orders.id, Number(id)))
      .returning();

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, order });
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Update failed.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
