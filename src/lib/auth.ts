import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";

const JWT_SECRET = process.env.JWT_SECRET || "fallback_secret_key";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

export function tokenFor(user: { id: number; role: string }) {
  // expiresIn accepts seconds (number) or ms-style string like "7d"
  const expiresInSeconds = 7 * 24 * 60 * 60; // 7 days
  return jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: expiresInSeconds,
  });
}

export function verifyToken(token: string): { id: number; role: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { id: number; role: string };
  } catch {
    return null;
  }
}

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(candidate: string, hash: string) {
  return bcrypt.compare(candidate, hash);
}

export function cleanUser(user: {
  id: number;
  name: string;
  phone: string;
  email: string | null;
  role: string;
  avatar: string | null;
  addresses: unknown;
}) {
  return {
    id: user.id,
    name: user.name,
    phone: user.phone,
    email: user.email,
    role: user.role,
    avatar: user.avatar,
    addresses: user.addresses,
  };
}

export async function getAuthUser(request: Request) {
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.split(" ")[1] : null;
  if (!token) return null;

  const decoded = verifyToken(token);
  if (!decoded) return null;

  const [user] = await db.select().from(users).where(eq(users.id, decoded.id)).limit(1);
  return user || null;
}

export async function requireAuth(request: Request) {
  const user = await getAuthUser(request);
  if (!user) {
    throw new Response(
      JSON.stringify({ success: false, message: "Authentication required." }),
      { status: 401, headers: { "Content-Type": "application/json" } }
    );
  }
  return user;
}

export async function requireAdmin(request: Request) {
  const user = await requireAuth(request);
  if (user.role !== "admin") {
    throw new Response(
      JSON.stringify({ success: false, message: "Admin access required." }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }
  return user;
}

export function money(value: number | string | null | undefined) {
  return new Intl.NumberFormat("en-PK", {
    style: "currency",
    currency: "PKR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}
