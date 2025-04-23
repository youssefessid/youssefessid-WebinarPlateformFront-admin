"use client"

import { createContext, useContext, useState, useEffect, type ReactNode } from "react"

export type Language = "en" | "fr"

interface LanguageContextType {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: string) => string
}

// Valeur par défaut pour éviter les erreurs lors du rendu côté serveur
const defaultContext: LanguageContextType = {
  language: "fr",
  setLanguage: () => {},
  t: (key: string) => key,
}

const LanguageContext = createContext<LanguageContextType>(defaultContext)

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Get initial language from localStorage or default to 'fr'
  const [language, setLanguageState] = useState<Language>("fr")
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const savedLanguage = localStorage.getItem("language") as Language
    if (savedLanguage && (savedLanguage === "en" || savedLanguage === "fr")) {
      setLanguageState(savedLanguage)
    }
    setIsLoaded(true)
  }, [])

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("language", language)
      // Update html lang attribute
      document.documentElement.lang = language
    }
  }, [language, isLoaded])

  const setLanguage = (lang: Language) => {
    setLanguageState(lang)
  }

  // Translation function
  const t = (key: string): string => {
    const translations = {
      en: {
        "auth.email": "Email",
        "auth.password": "Password",
        "auth.login": "Login",
        "auth.forgotPassword": "Forgot password?",
        "auth.noAccount": "Don't have an account?",
        "auth.register": "Register",
        "auth.loginTitle": "Login to your account",
        "auth.loginSubtitle": "Enter your credentials to access your account",
        "auth.rememberMe": "Remember me",
        "auth.loginProcessing": "Logging in...",
        "auth.loginButton": "Login",
        "auth.signup": "Sign up",
        "auth.loginSuccess": "Login successful",
        "auth.loginError": "An error occurred during login",
        "auth.invalidCredentials": "Invalid email or password",
      },
      fr: {
        "auth.email": "Email",
        "auth.password": "Mot de passe",
        "auth.login": "Connexion",
        "auth.forgotPassword": "Mot de passe oublié ?",
        "auth.noAccount": "Vous n'avez pas de compte ?",
        "auth.register": "S'inscrire",
        "auth.loginTitle": "Connectez-vous à votre compte",
        "auth.loginSubtitle": "Entrez vos identifiants pour accéder à votre compte",
        "auth.rememberMe": "Se souvenir de moi",
        "auth.loginProcessing": "Connexion en cours...",
        "auth.loginButton": "Se connecter",
        "auth.signup": "S'inscrire",
        "auth.loginSuccess": "Connexion réussie",
        "auth.loginError": "Une erreur est survenue lors de la connexion",
        "auth.invalidCredentials": "Email ou mot de passe invalide",
      },
    }
    return translations[language][key] || key
  }

  return <LanguageContext.Provider value={{ language, setLanguage, t }}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  return context
}
