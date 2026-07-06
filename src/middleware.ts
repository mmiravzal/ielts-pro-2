import { NextResponse, type NextRequest } from "next/server";
import { jwtVerify } from "jose";

/**
 * Route protection at the edge. Keeps the two trees strictly separated:
 *   /student/**  -> STUDENT only
 *   /admin/**    -> TEACHER or ADMIN only
 * Anything unauthenticated is bounced to /login.
 */

const key = new TextEncoder().encode(process.env.AUTH_SECRET ?? "dev-insecure-secret-change-me");

async function readRole(req: NextRequest): Promise<string | null> {
  const token = req.cookies.get("ielts_session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key);
    return (payload.role as string) ?? null;
  } catch {
    return null;
  }
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const role = await readRole(req);

  const wantsStudent = pathname.startsWith("/student");
  const wantsAdmin = pathname.startsWith("/admin");

  if (!role) {
    const url = req.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (wantsStudent && role !== "STUDENT") {
    return NextResponse.redirect(new URL("/admin/dashboard", req.url));
  }

  if (wantsAdmin && role !== "TEACHER" && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/student/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/student/:path*", "/admin/:path*"],
};
