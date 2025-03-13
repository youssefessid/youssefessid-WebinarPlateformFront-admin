"use client"

import { LoginForm } from "@/components/auth/forms/login-form"
import { useLanguage } from "@/contexts/LanguageContext"
import { PageContainer } from "@/components/layout/page-container"
import { PageHeader } from "@/components/layout/page-header"

export function LoginPage() {
  const { t } = useLanguage()

  return (
    <PageContainer maxWidth="md">
      <PageHeader title={t("auth.login")} className="mb-6" />
      <LoginForm />
    </PageContainer>
  )
}

