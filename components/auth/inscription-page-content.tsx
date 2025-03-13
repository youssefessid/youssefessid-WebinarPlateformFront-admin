"use client"

import UserRegistrationForm from "@/components/auth/forms/registration-form"
import { useLanguage } from "@/contexts/LanguageContext"

export function InscriptionPageContent() {
  const { t } = useLanguage()

  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8 text-primary">{t("register.title")}</h1>
        <UserRegistrationForm />
      </div>
    </main>
  )
}

