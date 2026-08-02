import { NextResponse } from "next/server";
import { db } from "@/db";
import { users, categories, products, reviews, cartItems, wishlistItems, orders } from "@/db/schema";
import { hashPassword } from "@/lib/auth";
import slugify from "slugify";
import { eq } from "drizzle-orm";

const productImages = [
  "/images/peshawari-chappal.jpg",
  "/images/black-chappal.jpg",
  "/images/royal-brown.jpg",
];

const categoryData = [
  "Classic Peshawari",
  "Double Sole",
  "Premium Leather",
  "Brown Collection",
  "Black Collection",
  "Luxury Collection",
  "New Arrival",
  "Best Seller",
];

export async function POST() {
  try {
    // Clean tables in order
    await db.delete(reviews);
    await db.delete(cartItems);
    await db.delete(wishlistItems);
    await db.delete(orders);
    await db.delete(products);
    await db.delete(categories);

    // Create categories
    const createdCategories = await db
      .insert(categories)
      .values(
        categoryData.map((name, index) => ({
          name,
          slug: slugify(name, { lower: true, strict: true }),
          featured: index < 6,
          imageUrl: productImages[index % productImages.length],
          imageAlt: name,
        }))
      )
      .returning();

    const classic = createdCategories.find((c) => c.name === "Classic Peshawari")!;
    const premium = createdCategories.find((c) => c.name === "Premium Leather")!;
    const luxury = createdCategories.find((c) => c.name === "Luxury Collection")!;

    // Create products
    await db.insert(products).values([
      {
        name: "Noor Classic Peshawari",
        slug: `noor-classic-peshawari-${Date.now().toString().slice(-5)}`,
        description:
          "Handcrafted Peshawari chappal made with premium full-grain leather and a durable comfort sole.",
        price: 6499,
        oldPrice: 7999,
        discountPercentage: 19,
        stock: 18,
        categoryId: classic.id,
        sizes: ["7", "8", "9", "10", "11"],
        colors: [{ name: "Rich Brown", hex: "#5A3E2B" }],
        material: "Premium Cow Leather",
        images: [{ url: productImages[0], alt: "Noor Classic Peshawari" }],
        featured: true,
        bestSeller: true,
        newArrival: false,
      },
      {
        name: "Adil Double Sole Black",
        slug: `adil-double-sole-black-${Date.now().toString().slice(-5)}`,
        description:
          "Bold black double-sole design with artisan stitching, elevated support and timeless traditional character.",
        price: 8499,
        oldPrice: 9999,
        discountPercentage: 15,
        stock: 12,
        categoryId: premium.id,
        sizes: ["8", "9", "10", "11"],
        colors: [{ name: "Midnight Black", hex: "#111111" }],
        material: "Italian Finish Leather",
        images: [{ url: productImages[1], alt: "Adil Double Sole Black" }],
        featured: true,
        bestSeller: true,
        newArrival: false,
      },
      {
        name: "Laloona Royal Brown",
        slug: `laloona-royal-brown-${Date.now().toString().slice(-5)}`,
        description:
          "A luxury brown leather sandal for formal gatherings, weddings and refined everyday style.",
        price: 9499,
        oldPrice: 11499,
        discountPercentage: 17,
        stock: 9,
        categoryId: luxury.id,
        sizes: ["7", "8", "9", "10"],
        colors: [{ name: "Royal Brown", hex: "#7A4E2D" }],
        material: "Hand Polished Leather",
        images: [{ url: productImages[2], alt: "Laloona Royal Brown" }],
        featured: true,
        bestSeller: false,
        newArrival: true,
      },
    ]);

    // Create admin user
    const adminPhone = "+923179743123";
    const [existingAdmin] = await db
      .select()
      .from(users)
      .where(eq(users.phone, adminPhone))
      .limit(1);

    if (!existingAdmin) {
      const hashed = await hashPassword("ChangeThisSecurePassword123!");
      await db.insert(users).values({
        name: "Sayed Adil Shah",
        phone: adminPhone,
        email: "admin@laloona.com",
        password: hashed,
        role: "admin",
      });
    }

    return NextResponse.json({
      success: true,
      message: "Seed completed successfully.",
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Seed failed.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
