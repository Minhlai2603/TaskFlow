import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Define public routes
  const isPublicRoute = pathname === "/login" || pathname === "/register";
  const isStaticFile = pathname.includes(".") || pathname.startsWith("/_next");
  const isApiRoute = pathname.startsWith("/api");

  // Skip middleware for static files and API routes
  if (isStaticFile || isApiRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get("taskflow_token");

  // Redirect from login/register to /my-tasks if already logged in
  if (isPublicRoute && token) {
    return NextResponse.redirect(new URL("/app/my-tasks", request.url));
  }

  // Protect all other routes
  if (!isPublicRoute && !token) {
    const url = new URL("/login", request.url);
    url.searchParams.set("message", "Vui lòng đăng nhập để tiếp tục.");
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    "/((?!api|_next/static|_next/image|favicon.ico).*)",
  ],
};
