"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useClientStore } from "@/store/clientStore"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/contexts/LanguageContext"
import { useToast } from "@/components/ui/use-toast"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { usePlanStore } from "@/store/planStore"
import { Check, CreditCard, X } from "lucide-react"
import { cn } from "@/lib/utils"

export default function AddClientForm() {
  const { createClient, createClientWithPlan, isLoading } = useClientStore()
  const { plans, getAvailablePlans, isLoading: plansLoading } = usePlanStore()
  const router = useRouter()
  const { t } = useLanguage()
  const { toast } = useToast()
  const [selectedTab, setSelectedTab] = useState("withoutPlan")
  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    industry: "",
    websiteUrl: "",
    logoUrl: "",
  })

  // Fetch available plans when component mounts
  useEffect(() => {
    getAvailablePlans()
  }, [getAvailablePlans])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handlePlanChange = (value: string) => {
    setSelectedPlanId(Number(value))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (selectedTab === "withPlan" && selectedPlanId) {
        const result = await createClientWithPlan(formData, selectedPlanId)
        if (result) {
          toast({
            title: t("client.addSuccess"),
            description: t("client.addSuccessWithPlan"),
          })
          router.push("/admin/client-management")
        }
      } else {
        const result = await createClient(formData)
        if (result) {
          toast({
            title: t("client.addSuccess"),
            description: t("client.addSuccessMessage"),
          })
          router.push("/admin/client-management")
        }
      }
    } catch (error) {
      toast({
        title: t("client.addError"),
        description: t("client.addErrorMessage"),
        variant: "destructive",
      })
    }
  }

  return (
    <Card className="border-0 shadow-md">
      <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-t-lg">
        <CardTitle className="text-2xl font-bold text-gray-800">{t("client.addNewClient")}</CardTitle>
        <CardDescription className="text-gray-600">{t("client.provideClientDetails")}</CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="mb-8">
          <div className="grid grid-cols-2 gap-4">
            <div
              className={cn(
                "relative p-6 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md",
                selectedTab === "withoutPlan" ? "border-blue-500 bg-blue-50" : "border-gray-200 hover:border-gray-300",
              )}
              onClick={() => setSelectedTab("withoutPlan")}
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center",
                    selectedTab === "withoutPlan" ? "bg-blue-500 text-white" : "bg-gray-100",
                  )}
                >
                  {selectedTab === "withoutPlan" ? <Check size={18} /> : <X size={18} className="text-gray-400" />}
                </div>
              </div>
              <h3 className="text-lg font-medium">{t("client.withoutPlan")}</h3>
              {selectedTab === "withoutPlan" && (
                <div className="absolute -top-2 -right-2 w-5 h-5 bg-blue-500 rounded-full border-2 border-white"></div>
              )}
            </div>

            <div
              className={cn(
                "relative p-6 border-2 rounded-lg cursor-pointer transition-all duration-200 hover:shadow-md",
                selectedTab === "withPlan" ? "border-indigo-500 bg-indigo-50" : "border-gray-200 hover:border-gray-300",
              )}
              onClick={() => setSelectedTab("withPlan")}
            >
              <div className="flex items-center justify-between mb-2">
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center",
                    selectedTab === "withPlan" ? "bg-indigo-500 text-white" : "bg-gray-100",
                  )}
                >
                  {selectedTab === "withPlan" ? (
                    <Check size={18} />
                  ) : (
                    <CreditCard size={18} className="text-gray-400" />
                  )}
                </div>
              </div>
              <h3 className="text-lg font-medium">{t("client.withPlan")}</h3>
              {selectedTab === "withPlan" && (
                <div className="absolute -top-2 -right-2 w-5 h-5 bg-indigo-500 rounded-full border-2 border-white"></div>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-gray-700">
              {t("client.name")} *
            </Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder={t("client.namePlaceholder")}
              required
              className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description" className="text-gray-700">
              {t("client.description")}
            </Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder={t("client.descriptionPlaceholder")}
              rows={3}
              className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="industry" className="text-gray-700">
              {t("client.industry")}
            </Label>
            <Input
              id="industry"
              name="industry"
              value={formData.industry}
              onChange={handleChange}
              placeholder={t("client.industryPlaceholder")}
              className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="websiteUrl" className="text-gray-700">
              {t("client.websiteUrl")}
            </Label>
            <Input
              id="websiteUrl"
              name="websiteUrl"
              type="url"
              value={formData.websiteUrl}
              onChange={handleChange}
              placeholder={t("client.websiteUrlPlaceholder")}
              className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="logoUrl" className="text-gray-700">
              {t("client.logoUrl")}
            </Label>
            <Input
              id="logoUrl"
              name="logoUrl"
              type="url"
              value={formData.logoUrl}
              onChange={handleChange}
              placeholder={t("client.logoUrlPlaceholder")}
              className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>

          {selectedTab === "withPlan" && (
            <div className="space-y-2 p-4 border border-indigo-200 rounded-lg bg-indigo-50">
              <Label htmlFor="planId" className="text-gray-700 flex items-center gap-2">
                <CreditCard size={16} className="text-indigo-500" />
                {t("client.selectPlan")} *
              </Label>
              <Select onValueChange={handlePlanChange} required>
                <SelectTrigger className="border-indigo-200 focus:border-indigo-500 focus:ring-indigo-500">
                  <SelectValue placeholder={t("client.selectPlanPlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  {plansLoading ? (
                    <SelectItem value="loading" disabled>
                      Loading plans...
                    </SelectItem>
                  ) : plans && plans.length > 0 ? (
                    plans.map((plan) => (
                      <SelectItem key={plan.id} value={plan.id.toString()}>
                        {plan.planType} - {plan.price}€
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-plans" disabled>
                      No plans available
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="flex gap-3 pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push("/admin/client-management")}
              className="border-gray-300 hover:bg-gray-50 text-gray-700"
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              disabled={isLoading || (selectedTab === "withPlan" && !selectedPlanId)}
              className={cn(
                "transition-all",
                selectedTab === "withPlan" ? "bg-indigo-600 hover:bg-indigo-700" : "bg-blue-600 hover:bg-blue-700",
              )}
            >
              {isLoading ? t("common.saving") : t("common.save")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
