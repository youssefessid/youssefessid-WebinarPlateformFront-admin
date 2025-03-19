"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Checkbox } from "@/components/ui/checkbox"
import { useData } from "@/contexts/DataContext"
import { useUserStore } from "@/store/userStore"
import { useLanguage } from "@/contexts/LanguageContext"
import { AuthCheck } from "@/components/auth/guards/auth-check"

export default function AddClientPage() {
  const router = useRouter()
  const { industries, companySizes, isLoading } = useData()
  const { addUser } = useUserStore()
  const { t, language } = useLanguage()

  // Générer un ID unique sans utiliser uuid
  const generateId = () => `user-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`

  const [formData, setFormData] = useState({
    id: generateId(),
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    companyName: "",
    industry: "",
    companySize: "",
    jobTitle: "",
    plans: [] as string[],
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
    status: "active",
  })

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  const handlePlanChange = (planId: string, checked: boolean) => {
    if (checked) {
      setFormData((prev) => ({ ...prev, plans: [...prev.plans, planId] }))
    } else {
      setFormData((prev) => ({ ...prev, plans: prev.plans.filter((p) => p !== planId) }))
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    addUser(formData)
    router.push("/admin")
  }

  const plans = [
    { id: "basic", label: language === "en" ? "Basic Plan" : "Plan Basique" },
    { id: "premium", label: language === "en" ? "Premium Plan" : "Plan Premium" },
    { id: "enterprise", label: language === "en" ? "Enterprise Plan" : "Plan Entreprise" },
  ]

  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <AuthCheck />
      <h1 className="text-3xl font-bold text-center mb-8 text-primary">{t("clients.addClient")}</h1>

      <Card className="max-w-4xl mx-auto">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <CardTitle className="text-xl font-semibold">{t("clients.newClient")}</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit}>
            <Tabs defaultValue="personal" className="w-full">
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="personal">{t("tabs.personal")}</TabsTrigger>
                <TabsTrigger value="professional">{t("tabs.professional")}</TabsTrigger>
                <TabsTrigger value="plans">{t("users.plans")}</TabsTrigger>
              </TabsList>

              <TabsContent value="personal" className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">{t("register.firstName")}</Label>
                    <Input
                      id="firstName"
                      value={formData.firstName}
                      onChange={(e) => handleChange("firstName", e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="lastName">{t("register.lastName")}</Label>
                    <Input
                      id="lastName"
                      value={formData.lastName}
                      onChange={(e) => handleChange("lastName", e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">{t("auth.email")}</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="phone">{t("register.phone")}</Label>
                  <Input id="phone" value={formData.phone} onChange={(e) => handleChange("phone", e.target.value)} />
                </div>
              </TabsContent>

              <TabsContent value="professional" className="space-y-4">
                <div>
                  <Label htmlFor="companyName">{t("register.companyName")}</Label>
                  <Input
                    id="companyName"
                    value={formData.companyName}
                    onChange={(e) => handleChange("companyName", e.target.value)}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="industry">{t("register.industry")}</Label>
                  {isLoading ? (
                    <div className="h-10 w-full bg-muted animate-pulse rounded-md"></div>
                  ) : (
                    <Select value={formData.industry} onValueChange={(value) => handleChange("industry", value)}>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={language === "en" ? "Select an industry" : "Sélectionnez un secteur d'activité"}
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {industries.map((industry) => (
                          <SelectItem key={industry.value} value={industry.value}>
                            {industry.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div>
                  <Label htmlFor="companySize">{t("register.companySize")}</Label>
                  {isLoading ? (
                    <div className="h-10 w-full bg-muted animate-pulse rounded-md"></div>
                  ) : (
                    <Select value={formData.companySize} onValueChange={(value) => handleChange("companySize", value)}>
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            language === "en" ? "Select company size" : "Sélectionnez la taille de l'entreprise"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {companySizes.map((size) => (
                          <SelectItem key={size.value} value={size.value}>
                            {size.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div>
                  <Label htmlFor="jobTitle">{t("register.jobTitle")}</Label>
                  <Input
                    id="jobTitle"
                    value={formData.jobTitle}
                    onChange={(e) => handleChange("jobTitle", e.target.value)}
                  />
                </div>
              </TabsContent>

              <TabsContent value="plans" className="space-y-4">
                <div className="space-y-4">
                  {plans.map((plan) => (
                    <div key={plan.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={plan.id}
                        checked={formData.plans.includes(plan.id)}
                        onCheckedChange={(checked) => handlePlanChange(plan.id, checked === true)}
                      />
                      <Label htmlFor={plan.id}>{plan.label}</Label>
                    </div>
                  ))}
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex justify-end space-x-2 mt-6">
              <Button type="button" variant="outline" onClick={() => router.push("/admin")}>
                {t("users.cancel")}
              </Button>
              <Button type="submit">{t("clients.addClient")}</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}

