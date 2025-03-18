"use client"

import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"

export function AuthCheck() {
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Check if the user is logged in
    const isLoggedIn = localStorage.getItem("isLoggedIn")

    // List of public routes that don't require authentication
    const publicRoutes = ["/login", "/inscription"]

    if (!isLoggedIn && !publicRoutes.includes(pathname)) {
      router.push("/login")
    } else if (isLoggedIn && pathname === "/login") {
      // If user is logged in and tries to access login page, redirect to dashboard
      router.push("/")
    }
  }, [router, pathname])

  return null
}

