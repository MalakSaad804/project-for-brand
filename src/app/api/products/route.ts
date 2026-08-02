import { NextResponse } from "next/server";
import { db } from "@/db";
import { products, categories } from "@/db/schema";
import { eq, gte, lte, desc, asc, ilike, and, sql } from "drizzle-orm";
import slugify from "slugify";
import { requireAdmin } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const q = url.searchParams.get("q") || "";
    const category = url.searchParams.get("category") || "";
    const sort = url.searchParams.get("sort") || "newest";
    const minPrice = url.searchParams.get("minPrice");
    const maxPrice = url.searchParams.get("maxPrice");
    const featured = url.searchParams.get("featured");
    const bestSeller = url.searchParams.get("bestSeller");
    const newArrival = url.searchParams.get("newArrival");
    const page = Math.max(1, Number(url.searchParams.get("page") || 1));
    const limit = Math.min(48, Math.max(1, Number(url.searchParams.get("limit") || 12)));

    const conditions = [];

    if (q) {
      conditions.push(ilike(products.name, `%${q}%`));
    }
    if (minPrice) {
      conditions.push(gte(products.price, Number(minPrice)));
    }
    if (maxPrice) {
      conditions.push(lte(products.price, Number(maxPrice)));
    }
    if (featured !== null && featured !== undefined && featured !== "") {
      conditions.push(eq(products.featured, featured === "true"));
    }
    if (bestSeller !== null && bestSeller !== undefined && bestSeller !== "") {
      conditions.push(eq(products.bestSeller, bestSeller === "true"));
    }
    if (newArrival !== null && newArrival !== undefined && newArrival !== "") {
      conditions.push(eq(products.newArrival, newArrival === "true"));
    }

    if (category) {
      const [cat] = await db
        .select()
        .from(categories)
        .where(eq(categories.slug, category))
        .limit(1);
      if (cat) {
        conditions.push(eq(products.categoryId, cat.id));
      }
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const sortMap: Record<string, ReturnType<typeof desc>> = {
      newest: desc(products.createdAt),
      priceAsc: asc(products.price),
      priceDesc: desc(products.price),
      rating: desc(products.rating),
      popular: desc(products.reviewCount),
    };

    const orderBy = sortMap[sort] || sortMap.newest;

    const [result, countResult] = await Promise.all([
      db
        .select({
          product: products,
          categoryName: categories.name,
          categorySlug: categories.slug,
        })
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(where)
        .orderBy(orderBy)
        .offset((page - 1) * limit)
        .limit(limit),
      db
        .select({ count: sql<number>`count(*)::int` })
        .from(products)
        .where(where),
    ]);

    const total = countResult[0]?.count || 0;

    const productList = result.map((r) => ({
      ...r.product,
      category: r.categoryName
        ? { id: r.product.categoryId, name: r.categoryName, slug: r.categorySlug }
        : null,
    }));

    return NextResponse.json({
      success: true,
      products: productList,
      pagination: { total, page, pages: Math.ceil(total / limit) },
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to fetch products.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAdmin(request);
    void user;
    const body = await request.json();

    if (!body.name || !body.description || !body.category) {
      return NextResponse.json(
        { success: false, message: "Name, description, and category are required." },
        { status: 422 }
      );
    }

    const price = Number(body.price) || 0;
    const oldPrice = Number(body.oldPrice) || 0;
    const discountPercentage =
      oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

    const baseSlug = slugify(body.name, { lower: true, strict: true });
    const slug = `${baseSlug}-${Date.now().toString().slice(-5)}`;

    const parseJson = (val: unknown) => {
      if (!val) return [];
      if (Array.isArray(val)) return val;
      if (typeof val === "string") {
        try {
          return JSON.parse(val);
        } catch {
          return val.split(",").map((s: string) => s.trim()).filter(Boolean);
        }
      }
      return [];
    };

    const imageUrls = body.imageUrls || body.images || "";
    const images = parseJson(imageUrls).map((img: string | { url: string }) =>
      typeof img === "string" ? { url: img, alt: body.name } : img
    );

    const [product] = await db
      .insert(products)
      .values({
        name: body.name.trim(),
        slug,
        description: body.description,
        price,
        oldPrice,
        discountPercentage,
        stock: Number(body.stock) || 0,
        categoryId: Number(body.category),
        sizes: parseJson(body.sizes),
        colors: parseJson(body.colors),
        material: body.material || null,
        images,
        featured: body.featured === true || body.featured === "true",
        bestSeller: body.bestSeller === true || body.bestSeller === "true",
        newArrival: body.newArrival === true || body.newArrival === "true",
        tags: parseJson(body.tags),
      })
      .returning();

    const [cat] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, product.categoryId))
      .limit(1);

    return NextResponse.json(
      {
        success: true,
        product: {
          ...product,
          category: cat ? { id: cat.id, name: cat.name, slug: cat.slug } : null,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Response) return err;
    const message = err instanceof Error ? err.message : "Failed to create product.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
