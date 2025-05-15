"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { createClient, createClientWithPlan, updateClient } from "@/services/client-service"
import { getPlans } from "@/services/plan-service"
import type { Client } from "@/types/client"
import type { Plan } from "@/types/plan"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { AlertCircle, Check, Globe, Briefcase, FileText, ImageIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Avatar } from "@/components/ui/avatar"

// Static list of common industries to avoid API CORS issues
const COMMON_INDUSTRIES = [
  "Accounting & Finance",
  "Agriculture",
  "Automotive",
  "Banking",
  "Biotechnology",
  "Construction",
  "Consulting",
  "Consumer Goods",
  "Education",
  "Energy & Utilities",
  "Entertainment",
  "Food & Beverage",
  "Government",
  "Healthcare",
  "Hospitality & Tourism",
  "Information Technology",
  "Insurance",
  "Legal Services",
  "Manufacturing",
  "Marketing & Advertising",
  "Media & Communications",
  "Mining & Metals",
  "Non-Profit",
  "Pharmaceuticals",
  "Real Estate",
  "Retail",
  "Telecommunications",
  "Transportation & Logistics",
  "Wholesale & Distribution",
  "Other",
]

interface ClientDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  client: Client | null
  onSave: (client: Client) => void
}

export function ClientDialog({ open, onOpenChange, client, onSave }: ClientDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const [isLoading, setIsLoading] = useState(false)
  const [plans, setPlans] = useState<Plan[]>([])
  const [activeTab, setActiveTab] = useState<string>("basic")
  const [selectedPlanId, setSelectedPlanId] = useState<string>("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [logoPreviewUrl, setLogoPreviewUrl] = useState<string>("")
  const [industries] = useState<string[]>(COMMON_INDUSTRIES)

  const [formData, setFormData] = useState<Omit<Client, "id"> & { id?: number }>({
    name: "",
    description: "",
    industry: "",
    websiteUrl: "",
    logoUrl: "",
  })

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const plansData = await getPlans()
        setPlans(plansData)
        if (plansData.length > 0) {
          setSelectedPlanId(plansData[0].id.toString())
        }

        if (plansData.length === 0) {
          toast({
            variant: "destructive",
            title: "Warning",
            description: "No plans available. You may need to create plans first.",
          })
        }
      } catch (error) {
        console.error("Failed to fetch plans:", error)
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load plans. Please try again.",
        })
      }
    }

    if (open) {
      fetchPlans()
    }
  }, [toast, open])

  useEffect(() => {
    if (client) {
      setFormData({
        id: client.id,
        name: client.name,
        description: client.description || "",
        industry: client.industry || "",
        websiteUrl: client.websiteUrl || "",
        logoUrl: client.logoUrl || "",
      })
      setActiveTab(t("clients.basic"))

      if (client.logoUrl) {
        setLogoPreviewUrl(client.logoUrl)
      }
    } else {
      setFormData({
        name: "",
        description: "",
        industry: "",
        websiteUrl: "",
        logoUrl: "",
      })
      setLogoPreviewUrl("")
    }
    setErrors({})
  }, [client, open])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = t("clients.namePlaceholder")
    }

    if (formData.websiteUrl && !isValidUrl(formData.websiteUrl)) {
      newErrors.websiteUrl = t("clients.invalidLogoUrl")
    }

    if (formData.logoUrl && !isValidUrl(formData.logoUrl)) {
      newErrors.logoUrl = t("clients.invalidLogoUrl")
    }

    if (activeTab === t("clients.withPlan") && !selectedPlanId) {
      newErrors.planId = t("clients.planRequired")
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const isValidUrl = (url: string) => {
    try {
      const urlToCheck = url.match(/^https?:\/\//) ? url : `https://${url}`
      new URL(urlToCheck)
      return true
    } catch (e) {
      return false
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }))
    }

    if (name === t("clients.logoUrl") && isValidUrl(value)) {
      setLogoPreviewUrl(value)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      toast({
        variant: "destructive",
        title: t("common.validationError"),
        description: t("common.checkFormErrors"),
      })
      return
    }

    setIsLoading(true)

    try {
      let savedClient: Client

      if (formData.id) {
        savedClient = await updateClient(formData.id.toString(), formData)
      } else {
        if (activeTab === t("clients.withPlan")) {
          savedClient = await createClientWithPlan(formData, selectedPlanId)
        } else {
          savedClient = await createClient(formData)
        }
      }

      onSave(savedClient)
      toast({
        title: "common.success",
        description: t("clients.updateSuccessMessage"),
        variant: "default",
      })
    } catch (error) {
      console.error("Failed to save client:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),

        description: t("clients.loadPlansError"),
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[650px] p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-2">
          <DialogTitle className="text-2xl font-semibold">{client ? t("clients.edit") : t("clients.add")}</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!client && (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <div className="px-6">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="basic" className="text-sm">
                    {t("clients.basic")}
                  </TabsTrigger>
                  <TabsTrigger value="with-plan" className="text-sm">
                    {t("clients.withPlan")}
                  </TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="basic" className="mt-0">
                <div className="px-6 py-4 space-y-5">
                  <ClientFormFields
                    formData={formData}
                    handleChange={handleChange}
                    errors={errors}
                    logoPreviewUrl={logoPreviewUrl}
                    industries={industries}
                    setFormData={setFormData}
                  />
                </div>
              </TabsContent>

              <TabsContent value="with-plan" className="mt-0">
                <div className="px-6 py-4 space-y-5">
                  <ClientFormFields
                    formData={formData}
                    handleChange={handleChange}
                    errors={errors}
                    logoPreviewUrl={logoPreviewUrl}
                    industries={industries}
                    setFormData={setFormData}
                  />

                  <div className="space-y-2">
                    <Label htmlFor="planId" className="text-sm font-medium flex items-center gap-2">
                      <FileText className="h-4 w-4 text-muted-foreground" />
                      Plan <span className="text-destructive">*</span>
                    </Label>
                    <Select
                      value={selectedPlanId}
                      onValueChange={(value) => {
                        setSelectedPlanId(value)
                        if (errors.planId) {
                          setErrors((prev) => ({ ...prev, planId: "" }))
                        }
                      }}
                    >
                      <SelectTrigger className={cn("w-full", errors.planId && "border-destructive ring-destructive")}>
                        <SelectValue placeholder={t("clients.selectPlan")} />
                      </SelectTrigger>
                      <SelectContent>
                        {plans.length === 0 ? (
                          <div className="p-2 text-sm text-muted-foreground">{t("clients.noPlansAvailable")}</div>
                        ) : (
                          plans.map((plan) => (
                            <SelectItem key={plan.id} value={plan.id.toString()}>
                              {plan.name || plan.planType || `Plan ${plan.id}`}
                            </SelectItem>
                          ))
                        )}
                      </SelectContent>
                    </Select>
                    {errors.planId && (
                      <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                        <AlertCircle className="h-3 w-3" /> {errors.planId}
                      </p>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          )}

          {client && (
            <div className="px-6 py-4 space-y-5">
              <ClientFormFields
                formData={formData}
                handleChange={handleChange}
                errors={errors}
                logoPreviewUrl={logoPreviewUrl}
                industries={industries}
                setFormData={setFormData}
              />
            </div>
          )}

          <DialogFooter className="px-6 py-4 bg-muted/30">
            <div className="flex justify-between w-full">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t("common.cancel")}
              </Button>
              <Button type="submit" disabled={isLoading} className="gap-2">
                {isLoading ? (
                  <>
                    <div className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    {t("comon.saving")}
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    {t("clients.save")}
                  </>
                )}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface ClientFormFieldsProps {
  formData: Omit<Client, "id"> & { id?: number }
  handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void
  errors: Record<string, string>
  logoPreviewUrl: string
  industries: string[]
  setFormData: React.Dispatch<React.SetStateAction<Omit<Client, "id"> & { id?: number }>>
}

function ClientFormFields({
  formData,
  handleChange,
  errors,
  logoPreviewUrl,
  industries,
  setFormData,
}: ClientFormFieldsProps) {
  const { t } = useLanguage()
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-2">
          <Label htmlFor="name" className="text-sm font-medium flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-muted-foreground" />
            {t("clients.name")} <span className="text-destructive">*</span>
          </Label>
          <Input
            id="name"
            name={t("clients.name")}
            value={formData.name}
            onChange={handleChange}
            className={cn(errors.name && "border-destructive ring-destructive")}
            placeholder={t("clients.namePlaceholder")}
          />
          {errors.name && (
            <p className="text-xs text-destructive flex items-center gap-1 mt-1">
              <AlertCircle className="h-3 w-3" /> {errors.name}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="industry" className="text-sm font-medium flex items-center gap-2">
            <Briefcase className="h-4 w-4 text-muted-foreground" />
            {t("clients.industry")}
          </Label>
          <Select
            value={formData.industry}
            onValueChange={(value) => {
              setFormData((prev) => ({ ...prev, industry: value }))
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("clients.industryPlaceholder")} />
            </SelectTrigger>
            <SelectContent className="max-h-[200px]">
              {industries.map((industry) => (
                <SelectItem key={industry} value={industry}>
                  {industry}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-2">
          <Label htmlFor="websiteUrl" className="text-sm font-medium flex items-center gap-2">
            <Globe className="h-4 w-4 text-muted-foreground" />
            {t("clients.websiteUrl")}
          </Label>
          <Input
            id="websiteUrl"
            name={t("clients.websiteUrl")}
            value={formData.websiteUrl}
            onChange={handleChange}
            className={cn(errors.websiteUrl && "border-destructive ring-destructive")}
            placeholder="https://example.com"
          />
          {errors.websiteUrl && (
            <p className="text-xs text-destructive flex items-center gap-1 mt-1">
              <AlertCircle className="h-3 w-3" /> {errors.websiteUrl}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="logoUrl" className="text-sm font-medium flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-muted-foreground" />
            {t("clients.logoUrl")}
          </Label>
          <div className="flex gap-3 items-center">
            <Input
              id="logoUrl"
              name={t("clients.logoUrl")}
              value={formData.logoUrl}
              onChange={handleChange}
              className={cn("flex-1", errors.logoUrl && "border-destructive ring-destructive")}
              placeholder="https://example.com/logo.png"
            />
            {logoPreviewUrl && (
              <Avatar className="h-10 w-10 border">
                <img
                  src={logoPreviewUrl.startsWith("http") ? logoPreviewUrl : `https://${logoPreviewUrl}`}
                  alt="Logo preview"
                  onError={(e) => {
                    e.currentTarget.src = "/placeholder.svg?height=40&width=40"
                  }}
                />
              </Avatar>
            )}
          </div>
          {errors.logoUrl && (
            <p className="text-xs text-destructive flex items-center gap-1 mt-1">
              <AlertCircle className="h-3 w-3" /> {errors.logoUrl}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description" className="text-sm font-medium flex items-center gap-2">
          <FileText className="h-4 w-4 text-muted-foreground" />
          {t("clients.description")}
        </Label>
        <Textarea
          id="description"
          name={t("clients.description")}
          value={formData.description}
          onChange={handleChange}
          rows={3}
          placeholder={t("clients.descriptionPlaceholder")}
          className="resize-none"
        />
      </div>
    </>
  )
}
