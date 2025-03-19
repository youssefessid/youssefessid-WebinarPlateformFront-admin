"use client"

import { UserManagement } from "@/components/admin/user-management"
import { AuthCheck } from "@/components/auth/auth-check"
import { DataProvider } from "@/contexts/DataContext"
import { useLanguage } from "@/contexts/LanguageContext"

export default function AdminPage() {
  const { t } = useLanguage()

  return (
    <DataProvider>
      <main className="container mx-auto py-10 px-4 md:px-6">
        <AuthCheck />
        <h1 className="text-3xl font-bold text-center mb-8 text-primary">{t("users.title")}</h1>
        <UserManagement />
      </main>
    </DataProvider>
  )
}

