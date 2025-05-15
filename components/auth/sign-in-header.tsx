"use client"

import { useLanguage } from "@/components/language/language-provider"
import { LanguageSwitcher } from "@/components/language/language-switcher"
import { ThemeToggle } from "@/components/theme/theme-toggle"
import { Logo } from "@/components/logo"

export function SignInHeader() {
  const { t } = useLanguage()

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-primary px-4 md:px-6">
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
      </div>
    </header>
  )
}
