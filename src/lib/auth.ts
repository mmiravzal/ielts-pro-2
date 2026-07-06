import "server-only";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import type { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";

/**
 * Lightweight session: a signed JWT in an httpOnly cookie.
 * Small on purpose — swap for Auth.js/NextAuth later without touching callers,
 * as long as getCurrentUser()/requireUser() keep the same shape.
 */

const COOKIE = "ielts_session";
const key = new TextEncoder().encode(process.env.AUTH_SECRET ?? "dev-insecure-secret-change-me");

export type SessionUser = {
  id: string;
  role: Role;
  fullName: string;
};

export async function createSession(user: SessionUser) {
  const token = await new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("30d")
    .sign(key);

  cookies().set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function destroySession() {
  cookies().delete(COOKIE);
}

/** Returns the session claims, or null if unauthenticated. Cheap: no DB hit. */
export async function getSession(): Promise<SessionUser | null> {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key);
    return { id: payload.id as string, role: payload.role as Role, fullName: payload.fullName as string };
  } catch {
    return null;
  }
}

/** Full user record for the current session (DB hit). Use in server components. */
export async function getCurrentUser() {
  const session = await getSession();
  if (!session) return null;
  return prisma.user.findUnique({
    where: { id: session.id },
    include: { group: true },
  });
}

/** Guard for server components / route handlers. Throws if the role is wrong. */
export async function requireUser(roles?: Role[]) {
  const session = await getSession();
  if (!session) throw new Error("UNAUTHENTICATED");
  if (roles && !roles.includes(session.role)) throw new Error("FORBIDDEN");
  return session;
}
