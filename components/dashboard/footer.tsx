"use client"

import { useLanguage } from "@/components/language/language-provider"
import { Logo } from "@/components/logo"

export function DashboardFooter() {
  const { t } = useLanguage()
  const currentYear = new Date().getFullYear()

  return (
    <footer className="border-t bg-primary py-6 text-primary-foreground">
      <div className="container flex flex-col items-center justify-center">
        <div className="flex items-center gap-2">
          <Logo size={24} />
          <p className="text-sm">
            © {currentYear} Webinova. {t("common.allRightsReserved")}
          </p>
        </div>
      </div>
    </footer>
  )
}
