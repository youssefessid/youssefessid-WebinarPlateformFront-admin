"use client"

import { useLanguage } from "@/components/language/language-provider"
import { LanguageSwitcher } from "@/components/language/language-switcher"
import { ThemeToggle } from "@/components/theme/theme-toggle"
import { Button } from "@/components/ui/button"
import { LogOut, Menu } from "lucide-react"
import { Logo } from "@/components/logo"
import { useSidebar } from "@/components/sidebar-provider"
import { useRouter } from "next/navigation"
import { logout } from "@/services/auth-service"
import { clearAuthTokens } from "@/lib/auth"
import { toast } from "@/hooks/use-toast"

export function DashboardHeader() {
  const { t } = useLanguage()
  const router = useRouter()
  const { toggleSidebar } = useSidebar()

  const handleLogout = async () => {
    try {
      await logout()
      clearAuthTokens()
      toast({
        title: t("success"),
        description: t("logoutSuccess"),
      })
      router.push("/sign-in")
    } catch (error) {
      console.error("Logout error:", error)
      clearAuthTokens()
      router.push("/sign-in")
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-primary px-4 md:px-6 shadow-md">
      <Button
        variant="ghost"
        size="icon"
        onClick={toggleSidebar}
        className="mr-2 text-primary-foreground hover:bg-primary/90"
      >
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle Menu</span>
      </Button>
      <div className="flex items-center gap-2">
        <Logo size={32} />
        <h1 className="text-lg font-semibold text-primary-foreground md:text-xl">
          <span className="text-[#e6156e]">Webi</span>
          <span className="text-[#00d4b8]">nova</span>
        </h1>
      </div>
      <div className="ml-auto flex items-center gap-4">
        <LanguageSwitcher />
        <ThemeToggle />
        <Button
          variant="ghost"
          size="sm"
          onClick={handleLogout}
          className="text-primary-foreground hover:bg-primary/90 transition-all duration-200"
        >
          <LogOut className="mr-2 h-4 w-4" />
          {t("nav.logout")}
        </Button>
      </div>
    </header>
  )
}
