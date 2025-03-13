"use client"

import { useState } from "react"
import type { UseFormReturn } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Eye, EyeOff, Check, X } from "lucide-react"
import { useLanguage } from "@/contexts/LanguageContext"

interface SecurityStepProps {
  form: UseFormReturn<any>
}

export function SecurityStep({ form }: SecurityStepProps) {
  const { t } = useLanguage()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({
    password: false,
    confirmPassword: false,
  })

  // Fonction pour marquer un champ comme touché
  const markAsTouched = (fieldName: string) => {
    setTouchedFields((prev) => ({
      ...prev,
      [fieldName]: true,
    }))
  }

  const passwordRequirements = [
    { id: "length", label: t("password.minLength"), regex: /.{8,}/ },
    { id: "uppercase", label: t("password.uppercase"), regex: /[A-Z]/ },
    { id: "lowercase", label: t("password.lowercase"), regex: /[a-z]/ },
    { id: "number", label: t("password.number"), regex: /\d/ },
    { id: "special", label: t("password.special"), regex: /[!@#$%^&*(),.?":{}|<>]/ },
  ]

  const checkPasswordStrength = (password: string) => {
    return passwordRequirements.map((req) => ({
      ...req,
      met: req.regex.test(password),
    }))
  }

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-primary">{t("register.security")}</h2>

      <FormField
        control={form.control}
        name="password"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t("register.password")}</FormLabel>
            <FormControl>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder={t("register.password")}
                  {...field}
                  className="pr-10"
                  onBlur={() => {
                    field.onBlur()
                    markAsTouched("password")
                  }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span className="sr-only">
                    {showPassword ? "Cacher le mot de passe" : "Afficher le mot de passe"}
                  </span>
                </Button>
              </div>
            </FormControl>
            {touchedFields.password && <FormMessage />}
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="confirmPassword"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t("register.confirmPassword")}</FormLabel>
            <FormControl>
              <div className="relative">
                <Input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder={t("register.confirmPassword")}
                  {...field}
                  className="pr-10"
                  onBlur={() => {
                    field.onBlur()
                    markAsTouched("confirmPassword")
                  }}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                >
                  {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  <span className="sr-only">
                    {showConfirmPassword ? "Cacher le mot de passe" : "Afficher le mot de passe"}
                  </span>
                </Button>
              </div>
            </FormControl>
            {touchedFields.confirmPassword && <FormMessage />}
          </FormItem>
        )}
      />

      <div className="bg-muted/30 p-4 rounded-md">
        <h3 className="text-sm font-medium mb-2 text-primary">{t("register.passwordStrength")}</h3>
        <ul className="text-sm space-y-1">
          {checkPasswordStrength(form.watch("password")).map((req) => (
            <li key={req.id} className="flex items-center">
              {req.met ? (
                <Check className="h-4 w-4 text-green-500 mr-2" />
              ) : (
                <X className="h-4 w-4 text-red-500 mr-2" />
              )}
              <span className={req.met ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}>
                {req.label}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

