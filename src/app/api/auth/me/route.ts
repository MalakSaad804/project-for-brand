import { NextResponse } from "next/server";
import { requireAuth, cleanUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const user = await requireAuth(request);
    return NextResponse.json({ success: true, user: cleanUser(user) });
  } catch (err) {
    if (err instanceof Response) return err;
    return NextResponse.json({ success: false, message: "Auth failed." }, { status: 401 });
  }
}
