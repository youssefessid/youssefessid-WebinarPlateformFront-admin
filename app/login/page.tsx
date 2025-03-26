"use client"

import { useState, useEffect } from "react"
import { LoginForm } from "@/components/auth/forms/login-form"
import { useLanguage } from "@/contexts/LanguageContext"

export default function LoginPage() {
  // État pour suivre si le composant est monté côté client
  const [isMounted, setIsMounted] = useState(false)

  // Utiliser useLanguage de manière sécurisée
  const langContext = useLanguage()
  const t = langContext?.t || ((key: string) => key)

  // Utiliser un état local pour le titre par défaut
  const [title, setTitle] = useState(t("auth.login"))

  // Effet pour marquer le composant comme monté côté client
  useEffect(() => {
    setIsMounted(true)
  }, [])

  useEffect(() => {
    if (isMounted) {
      setTitle(t("auth.login"))
    }
  }, [isMounted, t])

  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <div className="max-w-md mx-auto">
        <h1 className="text-3xl font-bold text-primary mb-6">{title}</h1>
        <LoginForm />
      </div>
    </main>
  )
}

