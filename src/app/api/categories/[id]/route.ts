import { NextResponse } from "next/server";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import { eq } from "drizzle-orm";
import slugify from "slugify";
import { requireAdmin } from "@/lib/auth";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAdmin(request);
    void user;
    const { id } = await params;
    const body = await request.json();

    const updateData: Record<string, unknown> = { updatedAt: new Date() };
    if (body.name) {
      updateData.name = body.name;
      updateData.slug = slugify(body.name, { lower: true, strict: true });
    }
    if (body.description !== undefined) updateData.description = body.description;
    if (body.featured !== undefined) updateData.featured = body.featured;
    if (body.imageUrl !== undefined) updateData.imageUrl = body.imageUrl;

    const [category] = await db
      .update(categories)
      .set(updateData)
      .where(eq(categories.id, Number(id)))
      .returning();

    if (!category) {
      return NextResponse.json({ success: false, message: "Category not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, category });
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Update failed.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAdmin(request);
    void user;
    const { id } = await params;

    const inUse = await db
      .select({ id: products.id })
      .from(products)
      .where(eq(products.categoryId, Number(id)))
      .limit(1);

    if (inUse.length > 0) {
      return NextResponse.json(
        { success: false, message: "This category contains products and cannot be deleted." },
        { status: 409 }
      );
    }

    await db.delete(categories).where(eq(categories.id, Number(id)));
    return NextResponse.json({ success: true, message: "Category deleted." });
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Delete failed.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
