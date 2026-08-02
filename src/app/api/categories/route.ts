import { NextResponse } from "next/server";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { desc, asc } from "drizzle-orm";
import slugify from "slugify";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    const result = await db
      .select()
      .from(categories)
      .orderBy(desc(categories.featured), asc(categories.name));

    return NextResponse.json({ success: true, categories: result });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch categories.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAdmin(request);
    void user;
    const body = await request.json();

    if (!body.name) {
      return NextResponse.json({ success: false, message: "Category name is required." }, { status: 422 });
    }

    const slug = slugify(body.name, { lower: true, strict: true });

    const [category] = await db
      .insert(categories)
      .values({
        name: body.name.trim(),
        slug,
        description: body.description || null,
        imageUrl: body.image?.url || body.imageUrl || null,
        imageAlt: body.image?.alt || body.imageAlt || body.name,
        featured: body.featured || false,
      })
      .returning();

    return NextResponse.json({ success: true, category }, { status: 201 });
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Failed to create category.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
