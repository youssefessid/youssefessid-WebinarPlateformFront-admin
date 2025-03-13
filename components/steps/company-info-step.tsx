"use client"

import type { UseFormReturn } from "react-hook-form"
import { FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { useState, useEffect } from "react"
import { useData } from "@/contexts/DataContext"
import { Skeleton } from "@/components/ui/skeleton"
import { AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useLanguage } from "@/contexts/LanguageContext"

interface CompanyInfoStepProps {
  form: UseFormReturn<any>
}

export function CompanyInfoStep({ form }: CompanyInfoStepProps) {
  const { t, language } = useLanguage()
  const { industries, companySizes, isLoading, error } = useData()

  // Ajouter un état pour suivre les champs touchés
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({
    companyName: false,
    industry: false,
    companySize: false,
    jobTitle: false,
    plans: false,
  })

  // Fonction pour marquer un champ comme touché
  const markAsTouched = (fieldName: string) => {
    setTouchedFields((prev) => ({
      ...prev,
      [fieldName]: true,
    }))
  }

  const plans = [
    { id: "basic", label: language === "en" ? "Basic Plan" : "Plan Basique" },
    { id: "premium", label: language === "en" ? "Premium Plan" : "Plan Premium" },
    { id: "enterprise", label: language === "en" ? "Enterprise Plan" : "Plan Entreprise" },
  ]

  // Ajouter un useEffect pour afficher des logs de débogage
  useEffect(() => {
    console.log("Industries loaded:", industries.length)
    console.log("Company sizes loaded:", companySizes.length)
  }, [industries, companySizes])

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-primary">{t("register.companyInfo")}</h2>

      <FormField
        control={form.control}
        name="companyName"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t("register.companyName")}</FormLabel>
            <FormControl>
              <Input
                placeholder={t("register.companyName")}
                {...field}
                onBlur={() => {
                  field.onBlur()
                  markAsTouched("companyName")
                }}
              />
            </FormControl>
            {touchedFields.companyName && <FormMessage />}
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="industry"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t("register.industry")}</FormLabel>
            {error ? (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {language === "en"
                    ? "Error loading industries. Please try again later."
                    : "Erreur lors du chargement des secteurs d'activité. Veuillez réessayer plus tard."}
                </AlertDescription>
              </Alert>
            ) : isLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <Select
                onValueChange={(value) => {
                  field.onChange(value)
                  markAsTouched("industry")
                }}
                defaultValue={field.value}
                onOpenChange={() => markAsTouched("industry")}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue
                      placeholder={language === "en" ? "Select your industry" : "Sélectionnez votre secteur d'activité"}
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {industries.map((industry) => (
                    <SelectItem key={industry.value} value={industry.value}>
                      {industry.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {touchedFields.industry && <FormMessage />}
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="companySize"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t("register.companySize")}</FormLabel>
            {error ? (
              <Alert variant="destructive" className="mb-4">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {language === "en"
                    ? "Error loading company sizes. Please try again later."
                    : "Erreur lors du chargement des tailles d'entreprise. Veuillez réessayer plus tard."}
                </AlertDescription>
              </Alert>
            ) : isLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <Select
                onValueChange={(value) => {
                  field.onChange(value)
                  markAsTouched("companySize")
                }}
                defaultValue={field.value}
                onOpenChange={() => markAsTouched("companySize")}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue
                      placeholder={language === "en" ? "Select company size" : "Sélectionnez la taille de l'entreprise"}
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {companySizes.map((size) => (
                    <SelectItem key={size.value} value={size.value}>
                      {size.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {touchedFields.companySize && <FormMessage />}
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="jobTitle"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{t("register.jobTitle")}</FormLabel>
            <FormControl>
              <Input
                placeholder={
                  language === "en"
                    ? "Ex: Marketing Director, Developer, etc."
                    : "Ex: Directeur Marketing, Développeur, etc."
                }
                {...field}
                onBlur={() => {
                  field.onBlur()
                  markAsTouched("jobTitle")
                }}
              />
            </FormControl>
            {touchedFields.jobTitle && <FormMessage />}
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="plans"
        render={() => (
          <FormItem>
            <FormLabel>{t("register.selectPlans")}</FormLabel>
            <div className="space-y-2">
              {plans.map((plan) => (
                <FormField
                  key={plan.id}
                  control={form.control}
                  name="plans"
                  render={({ field }) => {
                    return (
                      <FormItem key={plan.id} className="flex flex-row items-start space-x-3 space-y-0">
                        <FormControl>
                          <Checkbox
                            checked={field.value?.includes(plan.id)}
                            onCheckedChange={(checked) => {
                              markAsTouched("plans")
                              return checked
                                ? field.onChange([...field.value, plan.id])
                                : field.onChange(field.value?.filter((value: string) => value !== plan.id))
                            }}
                          />
                        </FormControl>
                        <FormLabel className="font-normal">{plan.label}</FormLabel>
                      </FormItem>
                    )
                  }}
                />
              ))}
            </div>
            {touchedFields.plans && <FormMessage />}
          </FormItem>
        )}
      />
    </div>
  )
}

