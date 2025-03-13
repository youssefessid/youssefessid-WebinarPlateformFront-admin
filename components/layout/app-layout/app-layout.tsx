"use client"

import type React from "react"

import { AppHeader } from "@/components/layout/app-layout/app-header"
import { Footer } from "@/components/layout/footer/footer"
import { AuthCheck } from "@/components/auth/guards/auth-check"

interface AppLayoutProps {
  children: React.ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen">
      <AuthCheck />
      <AppHeader />
      <main className="flex-1 p-4 md:p-6">{children}</main>
      <Footer />
    </div>
  )
}

