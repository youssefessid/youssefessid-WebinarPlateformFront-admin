import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme/theme-provider"
import { DataProvider } from "@/contexts/DataContext"
import { LanguageProvider } from "@/contexts/LanguageContext"
import { AuthCheck } from "@/components/auth/guards/auth-check"
import { Footer } from "@/components/layout/footer/footer"
import { Sidebar } from "@/components/layout/navigation/sidebar"
import { DarkModeToggle } from "@/components/theme/dark-mode-toggle"
import { LanguageSwitcher } from "@/components/language/language-switcher"
import { WebinovaLogo } from "@/components/ui/webinova-logo"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Webinova",
  description: "Un système de gestion des utilisateurs avec tableau de bord et formulaire d'inscription",
  generator: "v0.dev",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <LanguageProvider>
            <DataProvider>
              <AuthCheck />
              <div className="flex flex-col min-h-screen">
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
                <main className="flex-1 p-4 md:p-6">{children}</main>
                <Footer />
              </div>
            </DataProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}



import './globals.css'