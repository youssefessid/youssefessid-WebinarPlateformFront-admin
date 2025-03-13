"use client"

import { UserManagement } from "@/components/admin/user-management"
import { AuthCheck } from "@/components/auth/guards/auth-check"
import { DataProvider } from "@/contexts/DataContext"
import { useLanguage } from "@/contexts/LanguageContext"
import { PageContainer } from "@/components/layout/page-container"
import { PageHeader } from "@/components/layout/page-header"

export function AdminPage() {
  const { t } = useLanguage()

  return (
    <DataProvider>
      <PageContainer>
        <AuthCheck />
        <PageHeader title={t("users.title")} centered className="mb-8" />
        <UserManagement />
      </PageContainer>
    </DataProvider>
  )
}

