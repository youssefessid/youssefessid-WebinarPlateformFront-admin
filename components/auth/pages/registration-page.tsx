"use client"

import UserRegistrationForm from "@/components/auth/forms/registration-form"
import { useLanguage } from "@/contexts/LanguageContext"
import { PageContainer } from "@/components/layout/page-container"
import { PageHeader } from "@/components/layout/page-header"

export function RegistrationPage() {
  const { t } = useLanguage()

  return (
    <PageContainer maxWidth="3xl">
      <PageHeader title={t("register.title")} centered className="mb-8" />
      <UserRegistrationForm />
    </PageContainer>
  )
}

