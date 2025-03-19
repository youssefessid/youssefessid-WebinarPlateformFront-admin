"use client"

import { useLanguage } from "@/contexts/LanguageContext"
import { WebinovaLogo } from "@/components/ui/webinova-logo"

export function Footer() {
  const { t } = useLanguage()
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-primary text-primary-foreground py-4 border-t border-primary-foreground/10">
      <div className="container mx-auto px-4">
        <div className="flex items-center relative">
          {/* Logo à gauche */}
          <div className="flex items-center">
            <WebinovaLogo height={30} brightMode={true} />
          </div>

          {/* Copyright au milieu */}
          <div className="absolute left-1/2 transform -translate-x-1/2 text-center">
            <span className="text-xs text-primary-foreground/80">
              © {currentYear} Webinova. {t("footer.allRightsReserved")}
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}

