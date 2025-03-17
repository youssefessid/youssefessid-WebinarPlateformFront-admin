import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// List of public routes that don't require authentication
const publicRoutes = ["/login"]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Check if the current path is a public route
  const isPublicRoute = publicRoutes.some((route) => pathname === route || pathname.startsWith(`${route}/`))

  // Skip middleware for public routes, static files, and API routes
  if (isPublicRoute || pathname.includes("/_next") || pathname.includes("/api/")) {
    return NextResponse.next()
  }

  // Check if the user is logged in via cookie
  const isLoggedIn = request.cookies.get("isLoggedIn")?.value === "true"

  // If user is not logged in and trying to access a protected route, redirect to login
  if (!isLoggedIn) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

// Configure the middleware to run on specific paths
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}

