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
}

export function PhoneNumberInput({ value, onChange, onCountryChange, className, error, ...props }: PhoneInputProps) {
  const [mounted, setMounted] = useState(false)
  const [isValid, setIsValid] = useState(true)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (value) {
      try {
        const isValid = isPossiblePhoneNumber(value)
        setIsValid(isValid)

        // Extraire le code pays du numéro de téléphone
        if (value && value.length > 1) {
          try {
            const phoneNumber = parsePhoneNumber(value)
            if (phoneNumber && phoneNumber.country && onCountryChange) {
              onCountryChange(phoneNumber.country)
            }
          } catch (e) {
            console.error("Erreur lors de l'analyse du numéro de téléphone:", e)
          }
        }
      } catch (e) {
        setIsValid(false)
      }
    } else {
      setIsValid(true)
    }
  }, [value, onCountryChange])

  if (!mounted) {
    return null
  }

  return (
    <div className={cn("relative", className)}>
      <PhoneInput
        international
        countryCallingCodeEditable={false}
        defaultCountry="FR"
        value={value}
        onChange={(newValue) => {
          onChange(newValue || "")

          // Mettre à jour le pays lorsque l'utilisateur change de pays
          if (newValue && onCountryChange) {
            try {
              const phoneNumber = parsePhoneNumber(newValue)
              if (phoneNumber && phoneNumber.country) {
                onCountryChange(phoneNumber.country)
              }
            } catch (e) {
              console.error("Erreur lors de l'analyse du numéro de téléphone:", e)
            }
          }
        }}
        className={cn(
          "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background",
          "file:border-0 file:bg-transparent file:text-sm file:font-medium",
          "placeholder:text-muted-foreground",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          "disabled:cursor-not-allowed disabled:opacity-50",
          error || !isValid ? "border-destructive" : "",
        )}
      />
      {!isValid && value && (
        <p className="text-destructive text-sm mt-1">Numéro de téléphone invalide pour le pays sélectionné</p>
      )}
    </div>
  )
}

