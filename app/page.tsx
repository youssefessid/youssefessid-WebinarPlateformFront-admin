"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { LoadingSpinner } from "@/components/ui/loading-spinner"

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    // Always redirect to login page as the entry point
    router.push("/login")
  }, [router])

  // Display loading screen while redirecting
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <LoadingSpinner size={8} className="mb-4" />
        <h2 className="text-xl font-semibold mb-2">Chargement...</h2>
        <p className="text-muted-foreground">Redirection vers la page de connexion</p>
      </div>
    </div>
  )
}

