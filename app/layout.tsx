import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { ThemeProvider } from "@/components/theme/theme-provider"
import { DataProvider } from "@/contexts/DataContext"
import { LanguageProvider } from "@/contexts/LanguageContext"
import { AppLayout } from "@/components/layout/app-layout/app-layout"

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
              <AppLayout>{children}</AppLayout>
            </DataProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}



import './globals.css'