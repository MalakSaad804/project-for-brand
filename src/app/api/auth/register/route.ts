import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import { hashPassword, tokenFor, cleanUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { name, phone, email, password } = await request.json();

    if (!name || name.length < 2) {
      return NextResponse.json({ success: false, message: "Name must be at least 2 characters." }, { status: 422 });
    }
    if (!phone || phone.length < 8) {
      return NextResponse.json({ success: false, message: "Valid phone number is required." }, { status: 422 });
    }
    if (!password || password.length < 6) {
      return NextResponse.json({ success: false, message: "Password must be at least 6 characters." }, { status: 422 });
    }

    const conditions = [eq(users.phone, phone)];
    if (email) conditions.push(eq(users.email, email));

    const existing = await db.select().from(users).where(or(...conditions)).limit(1);
    if (existing.length > 0) {
      return NextResponse.json(
        { success: false, message: "An account already exists with this phone or email." },
        { status: 409 }
      );
    }

    const hashed = await hashPassword(password);
    const [user] = await db
      .insert(users)
      .values({
        name: name.trim(),
        phone: phone.trim(),
        email: email?.trim()?.toLowerCase() || null,
        password: hashed,
      })
      .returning();

    return NextResponse.json(
      { success: true, token: tokenFor(user), user: cleanUser(user) },
      { status: 201 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Registration failed.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
