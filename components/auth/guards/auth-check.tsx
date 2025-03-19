"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"

export function AuthCheck() {
  const router = useRouter()
  const pathname = usePathname()
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    // Mark that we're on the client side
    setIsClient(true)

    // Check if the user is logged in
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true"

    // List of public routes that don't require authentication
    const publicRoutes = ["/login", "/inscription"]
    const isPublicRoute = publicRoutes.includes(pathname)

    // Protected routes that require authentication
    const protectedRoutes = ["/dashboard", "/admin", "/plans", "/admin/add-client"]
    const isProtectedRoute = protectedRoutes.some((route) => pathname.startsWith(route))

    if (!isLoggedIn && isProtectedRoute) {
      // Redirect to login if not logged in and trying to access a protected route
      router.push("/login")
    } else if (isLoggedIn && pathname === "/") {
      // If logged in and on home page, redirect to dashboard
      router.push("/dashboard")
    }
    // Remove the redirection from login to dashboard when already logged in
    // This allows users to access the login page even when logged in
  }, [router, pathname])

  return null
}

