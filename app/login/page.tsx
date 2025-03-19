"use client"

import { LoginForm } from "@/components/auth/forms/login-form"
import { useLanguage } from "@/contexts/LanguageContext"

export default function LoginPage() {
  const { t } = useLanguage()

  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-bold text-primary mb-6">{t("auth.login")}</h1>
        <LoginForm />
      </div>
    </main>
  )
}

