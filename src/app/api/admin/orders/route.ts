import { NextResponse } from "next/server";
import { db } from "@/db";
import { orders, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const admin = await requireAdmin(request);
    void admin;

    const result = await db
      .select({
        order: orders,
        userName: users.name,
        userPhone: users.phone,
      })
      .from(orders)
      .leftJoin(users, eq(orders.userId, users.id))
      .orderBy(desc(orders.createdAt));

    return NextResponse.json({
      success: true,
      orders: result.map((r) => ({
        ...r.order,
        user: { name: r.userName, phone: r.userPhone },
      })),
    });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json(
      { success: false, message: "Failed to fetch orders." },
      { status: 500 }
    );
  }
}
