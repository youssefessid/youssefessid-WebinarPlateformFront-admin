import type React from "react"
import { Inter } from "next/font/google"
import { Toaster } from "sonner"
import { ThemeProvider } from "@/components/theme/theme-provider"
import { LanguageProvider } from "@/components/language/language-provider"
import { AuthProvider } from "@/components/auth/auth-provider"
import { SidebarProvider } from "@/components/sidebar-provider"
import "./globals.css"

const inter = Inter({ subsets: ["latin"] })

export const metadata = {
  title: "Webinova Admin Dashboard",
  description: "Admin dashboard for Webinova platform",
  generator: "v0.dev",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          <LanguageProvider>
            <AuthProvider>
              <SidebarProvider>
                {children}
                <Toaster position="bottom-right" richColors closeButton />
              </SidebarProvider>
            </AuthProvider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
