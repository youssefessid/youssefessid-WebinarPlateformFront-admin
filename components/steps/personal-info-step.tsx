"use client"

import { useState, useEffect } from "react"
import type { UseFormReturn } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { PhoneNumberInput } from "@/components/ui/phone-input"
import { isPossiblePhoneNumber } from "react-phone-number-input"
import { useUserStore } from "@/store/userStore"
import { useLanguage } from "@/contexts/LanguageContext"

interface PersonalInfoStepProps {
  form: UseFormReturn<any>
}

export function PersonalInfoStep({ form }: PersonalInfoStepProps) {
  const { t } = useLanguage()
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({
    firstName: false,
    lastName: false,
    email: false,
    phone: false,
  })

  const [phoneError, setPhoneError] = useState<string | null>(null)
  const { users } = useUserStore()

  const markAsTouched = (fieldName: string) => {
    setTouchedFields((prev) => ({
      ...prev,
      [fieldName]: true,
    }))
  }

  // Valider le numéro de téléphone lorsqu'il change
  useEffect(() => {
    const phoneValue = form.watch("phone")

    if (phoneValue && touchedFields.phone) {
      try {
        // Vérifier si le numéro est valide pour n'importe quel pays
        const isValid = isPossiblePhoneNumber(phoneValue)
        if (!isValid) {
          setPhoneError("Numéro de téléphone invalide")
        } else {
          setPhoneError(null)
        }
      } catch (e) {
        setPhoneError("Format de numéro de téléphone invalide")
      }
    } else {
      setPhoneError(null)
    }
  }, [form, touchedFields.phone])

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-primary">{t("register.personalInfo")}</h2>

      <FormField
        control={form.control}
        name="firstName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t("register.firstName")}</FormLabel>
            <FormControl>
              <Input
                placeholder={t("register.firstName")}
                {...field}
                onBlur={() => {
                  field.onBlur()
                  markAsTouched("firstName")
                }}
              />
            </FormControl>
            {touchedFields.firstName && <FormMessage />}
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="lastName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t("register.lastName")}</FormLabel>
            <FormControl>
              <Input
                placeholder={t("register.lastName")}
                {...field}
                onBlur={() => {
                  field.onBlur()
                  markAsTouched("lastName")
                }}
              />
            </FormControl>
            {touchedFields.lastName && <FormMessage />}
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="email"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t("auth.email")}</FormLabel>
            <FormControl>
              <Input
                type="email"
                placeholder="votre.email@exemple.com"
                {...field}
                onBlur={() => {
                  field.onBlur()
                  markAsTouched("email")
                }}
                onChange={(e) => {
                  field.onChange(e)
                  // Vérifier l'email en temps réel
                  const emailValue = e.target.value
                  if (emailValue) {
                    const emailExists = users.some(
                      (user) => user.email.toLowerCase().trim() === emailValue.toLowerCase().trim(),
                    )

                    if (emailExists) {
                      form.setError("email", {
                        type: "manual",
                        message: "Cet email est déjà utilisé par un autre client",
                      })
                    } else {
                      form.clearErrors("email")
                    }
                  }
                }}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="phone"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t("register.phone")}</FormLabel>
            <FormControl>
              <PhoneNumberInput
                value={field.value}
                onChange={(value) => {
                  field.onChange(value)
                  markAsTouched("phone")

                  // Vérifier immédiatement la validité du numéro
                  if (value) {
                    try {
                      const isValid = isPossiblePhoneNumber(value)
                      setPhoneError(isValid ? null : "Numéro de téléphone invalide")
                    } catch (e) {
                      setPhoneError(null) // Réinitialiser l'erreur si le format n'est pas encore complet
                    }
                  } else {
                    setPhoneError(null)
                  }
                }}
                onCountryChange={(country) => {
                  form.setValue("country", country)
                }}
                className="w-full"
                error={!!phoneError}
                showErrorMessage={false}
              />
            </FormControl>
            {phoneError ? <p className="text-sm font-medium text-destructive">{phoneError}</p> : <FormMessage />}
          </FormItem>
        )}
      />
    </div>
  )
}

