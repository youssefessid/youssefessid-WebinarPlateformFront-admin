"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Role, type User } from "@/types/user"
import { getUserData, isAuthenticated, clearAuthTokens } from "@/lib/auth"

interface AuthContextType {
  user: User | null
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isLoading: true,
})

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    const checkAuth = async () => {
      setIsLoading(true)

      try {
        if (isAuthenticated()) {
          const storedUser = getUserData()
          if (storedUser) {
            setUser(storedUser)

            if (pathname === "/sign-in" && storedUser.role==Role.ADMIN) {
              router.push("/admin")
            }
          } else {
            clearAuthTokens()
            if (pathname !== "/sign-in") {
              router.push("/sign-in")
            }
          }
        } else {
          if (pathname !== "/sign-in") {
            router.push("/sign-in")
          }
        }
      } catch (error) {
        console.error("Auth check error:", error)
        clearAuthTokens()
        if (pathname !== "/sign-in") {
          router.push("/sign-in")
        }
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [pathname, router])

  return <AuthContext.Provider value={{ user, isLoading }}>{children}</AuthContext.Provider>
}