import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { requireAuth, cleanUser } from "@/lib/auth";

export async function PUT(request: Request) {
  try {
    const user = await requireAuth(request);
    const body = await request.json();

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.name !== undefined) updateData.name = body.name;
    if (body.phone !== undefined) updateData.phone = body.phone;
    if (body.email !== undefined) updateData.email = body.email;
    if (body.avatar !== undefined) updateData.avatar = body.avatar;
    if (body.addresses !== undefined) updateData.addresses = body.addresses;

    const [updated] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, user.id))
      .returning();

    return NextResponse.json({ success: true, user: cleanUser(updated) });
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Update failed.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
