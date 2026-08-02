import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, or } from "drizzle-orm";
import { comparePassword, tokenFor, cleanUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const { identifier, password } = await request.json();

    if (!identifier || !password) {
      return NextResponse.json(
        { success: false, message: "Phone/email and password are required." },
        { status: 422 }
      );
    }

    const [user] = await db
      .select()
      .from(users)
      .where(
        or(
          eq(users.phone, identifier),
          eq(users.email, String(identifier).toLowerCase())
        )
      )
      .limit(1);

    if (!user || !(await comparePassword(password, user.password))) {
      return NextResponse.json(
        { success: false, message: "Incorrect phone/email or password." },
        { status: 401 }
      );
    }

    return NextResponse.json({
      success: true,
      token: tokenFor(user),
      user: cleanUser(user),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Login failed.";
    return NextResponse.json({ success: false, message }, { status: 500 });
  }
}
