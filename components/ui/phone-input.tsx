"use client"

import type React from "react"
import PhoneInput from "react-phone-number-input"
import { isPossiblePhoneNumber, parsePhoneNumber } from "react-phone-number-input"
import { useState, useEffect } from "react"
import { cn } from "@/lib/utils"
import "react-phone-number-input/style.css"

interface PhoneInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  value: string
  onChange: (value: string) => void
  onCountryChange?: (country: string) => void
  className?: string
  error?: boolean
  showErrorMessage?: boolean
}

export function PhoneNumberInput({
  value,
  onChange,
  onCountryChange,
  className,
  error,
  showErrorMessage = true,
  ...props
}: PhoneInputProps) {
  const [mounted, setMounted] = useState(false)
  const [isValid, setIsValid] = useState(true)
  const [lastCheckedValue, setLastCheckedValue] = useState("")

  useEffect(() => {
    setMounted(true)
  }, [])

  // Mise à jour de la validité et du pays
  useEffect(() => {
    if (value && value !== lastCheckedValue) {
      setLastCheckedValue(value)

      try {
        // Vérifier si le numéro est valide pour n'importe quel pays
        const isValid = isPossiblePhoneNumber(value)
        setIsValid(isValid)

        // Extraire le code pays du numéro de téléphone
        if (value.length > 1 && onCountryChange) {
          try {
            const phoneNumber = parsePhoneNumber(value)
            if (phoneNumber && phoneNumber.country) {
              onCountryChange(phoneNumber.country)
            }
          } catch (e) {
            // Erreur silencieuse
          }
        }
      } catch (e) {
        // Si le format n'est pas encore complet, ne pas marquer comme invalide
        setIsValid(true)
      }
    } else if (!value) {
      setIsValid(true)
      setLastCheckedValue("")
    }
  }, [value, onCountryChange, lastCheckedValue])

  if (!mounted) {
    return null
  }

  return (
    <div className={cn("relative", className)}>
      <PhoneInput
        international
        countryCallingCodeEditable={false}
        defaultCountry="TN"
        value={value}
        onChange={(newValue) => {
          onChange(newValue || "")
        }}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background",
          "file:border-0 file:bg-transparent file:text-sm file:font-medium",
          "placeholder:text-muted-foreground",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-50",
          error && !isValid ? "border-destructive" : "",
        )}
      />
      {showErrorMessage && !isValid && value && (
        <p className="text-destructive text-sm mt-1">Numéro de téléphone invalide</p>
      )}
    </div>
  )
}

