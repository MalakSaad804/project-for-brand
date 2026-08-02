import { NextResponse } from "next/server";
import { db } from "@/db";
import { products, categories, reviews, users } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { requireAdmin } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const [result] = await db
      .select({
        product: products,
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(products)
      .leftJoin(categories, eq(products.categoryId, categories.id))
      .where(eq(products.slug, slug))
      .limit(1);

    if (!result) {
      // Try by ID
      const id = Number(slug);
      if (!isNaN(id)) {
        const [byId] = await db
          .select({
            product: products,
            categoryName: categories.name,
            categorySlug: categories.slug,
          })
          .from(products)
          .leftJoin(categories, eq(products.categoryId, categories.id))
          .where(eq(products.id, id))
          .limit(1);

        if (!byId) {
          return NextResponse.json(
            { success: false, message: "Product not found." },
            { status: 404 }
          );
        }

        const productReviews = await db
          .select({
            review: reviews,
            userName: users.name,
            userAvatar: users.avatar,
          })
          .from(reviews)
          .leftJoin(users, eq(reviews.userId, users.id))
          .where(eq(reviews.productId, byId.product.id))
          .orderBy(desc(reviews.createdAt));

        return NextResponse.json({
          success: true,
          product: {
            ...byId.product,
            category: byId.categoryName
              ? { id: byId.product.categoryId, name: byId.categoryName, slug: byId.categorySlug }
              : null,
          },
          reviews: productReviews.map((r) => ({
            ...r.review,
            user: { name: r.userName, avatar: r.userAvatar },
          })),
        });
      }

      return NextResponse.json(
        { success: false, message: "Product not found." },
        { status: 404 }
      );
    }

    const productReviews = await db
      .select({
        review: reviews,
        userName: users.name,
        userAvatar: users.avatar,
      })
      .from(reviews)
      .leftJoin(users, eq(reviews.userId, users.id))
      .where(eq(reviews.productId, result.product.id))
      .orderBy(desc(reviews.createdAt));

    return NextResponse.json({
      success: true,
      product: {
        ...result.product,
        category: result.categoryName
          ? { id: result.product.categoryId, name: result.categoryName, slug: result.categorySlug }
          : null,
      },
      reviews: productReviews.map((r) => ({
        ...r.review,
        user: { name: r.userName, avatar: r.userAvatar },
      })),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch product.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await requireAdmin(request);
    void user;
    const { slug } = await params;
    const id = Number(slug);
    const body = await request.json();

    const updateData: Record<string, unknown> = { updatedAt: new Date() };

    if (body.name !== undefined) updateData.name = body.name;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.price !== undefined) updateData.price = Number(body.price);
    if (body.oldPrice !== undefined) updateData.oldPrice = Number(body.oldPrice);
    if (body.stock !== undefined) updateData.stock = Number(body.stock);
    if (body.material !== undefined) updateData.material = body.material;
    if (body.category !== undefined) updateData.categoryId = Number(body.category);
    if (body.featured !== undefined) updateData.featured = body.featured === true || body.featured === "true";
    if (body.bestSeller !== undefined) updateData.bestSeller = body.bestSeller === true || body.bestSeller === "true";
    if (body.newArrival !== undefined) updateData.newArrival = body.newArrival === true || body.newArrival === "true";

    const [product] = await db
      .update(products)
      .set(updateData)
      .where(eq(products.id, id))
      .returning();

    if (!product) {
      return NextResponse.json({ success: false, message: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, product });
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Update failed.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const user = await requireAdmin(request);
    void user;
    const { slug } = await params;
    const id = Number(slug);

    const [product] = await db
      .delete(products)
      .where(eq(products.id, id))
      .returning();

    if (!product) {
      return NextResponse.json({ success: false, message: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Product deleted." });
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Delete failed.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
