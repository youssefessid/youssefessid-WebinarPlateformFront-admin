"use client"

import { Button } from "@/components/ui/button"
import { LogOut } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useLanguage } from "@/contexts/LanguageContext"

interface LogoutButtonProps {
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link"
  size?: "default" | "sm" | "lg" | "icon"
  className?: string
  showIcon?: boolean
}

export function LogoutButton({
  variant = "ghost",
  size = "default",
  className = "",
  showIcon = true,
}: LogoutButtonProps) {
  const router = useRouter()
  const { t } = useLanguage()

  const handleLogout = () => {
    // Clear authentication state
    localStorage.removeItem("isLoggedIn")

    // Show success message
    toast.success(t("auth.logoutSuccess") || "Logged out successfully")

    // Redirect to login page
    router.push("/login")
  }

  return (
    <Button variant={variant} size={size} onClick={handleLogout} className={className}>
      {showIcon && <LogOut className="h-4 w-4 mr-2" />}
      {t("nav.logout")}
    </Button>
  )
}

