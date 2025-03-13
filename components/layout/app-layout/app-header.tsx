"use client"

import { LanguageSwitcher } from "@/components/language/language-switcher"
import { DarkModeToggle } from "@/components/theme/dark-mode-toggle"
import { WebinovaLogo } from "@/components/ui/webinova-logo"
import { Sidebar } from "@/components/layout/navigation/sidebar"

export function AppHeader() {
  return (
    <header className="flex justify-between items-center p-4 bg-primary text-primary-foreground">
      <div className="flex items-center space-x-4">
        <Sidebar />
        <WebinovaLogo height={40} brightMode={false} />
      </div>
      <div className="flex items-center space-x-2">
        <LanguageSwitcher />
        <DarkModeToggle />
      </div>
    </header>
  )
}

