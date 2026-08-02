import { NextResponse } from "next/server";
import { db } from "@/db";
import { products, users, orders } from "@/db/schema";
import { ne, sql, desc, eq, count as drizzleCount } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const admin = await requireAdmin(request);
    void admin;

    const [productCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(products);

    const [customerCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(users)
      .where(eq(users.role, "customer"));

    const [orderCount] = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(orders);

    const [revenueResult] = await db
      .select({ total: sql<number>`coalesce(sum(total), 0)::int` })
      .from(orders)
      .where(ne(orders.orderStatus, "cancelled"));

    const recentOrders = await db
      .select({
        order: orders,
        userName: users.name,
      })
      .from(orders)
      .leftJoin(users, eq(orders.userId, users.id))
      .orderBy(desc(orders.createdAt))
      .limit(6);

    const sales = await db
      .select({
        date: sql<string>`to_char(${orders.createdAt}, 'YYYY-MM-DD')`,
        revenue: sql<number>`sum(total)::int`,
        orderCount: drizzleCount(),
      })
      .from(orders)
      .where(ne(orders.orderStatus, "cancelled"))
      .groupBy(sql`to_char(${orders.createdAt}, 'YYYY-MM-DD')`)
      .orderBy(sql`to_char(${orders.createdAt}, 'YYYY-MM-DD')`)
      .limit(30);

    return NextResponse.json({
      success: true,
      stats: {
        products: productCount.count,
        customers: customerCount.count,
        orders: orderCount.count,
        revenue: revenueResult.total,
        sales: sales.map((s) => ({
          _id: s.date,
          revenue: s.revenue,
          orders: Number(s.orderCount),
        })),
        recentOrders: recentOrders.map((r) => ({
          ...r.order,
          user: { name: r.userName },
        })),
      },
    });
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Failed to fetch dashboard.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
