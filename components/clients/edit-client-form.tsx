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
import type { Client } from "@/types/Client"

interface EditClientFormProps {
  clientId: number
}

export default function EditClientForm({ clientId }: EditClientFormProps) {
  const { getClientById, updateClient, isLoading } = useClientStore()
  const router = useRouter()
  const { t } = useLanguage()
  const { toast } = useToast()
  const [formData, setFormData] = useState<Partial<Client>>({
    name: "",
    description: "",
    industry: "",
    websiteUrl: "",
    logoUrl: "",
  })

  useEffect(() => {
    const fetchClient = async () => {
      const client = await getClientById(clientId)
      if (client) {
        setFormData({
          name: client.name,
          description: client.description || "",
          industry: client.industry || "",
          websiteUrl: client.websiteUrl || "",
          logoUrl: client.logoUrl || "",
        })
      } else {
        toast({
          title: t("client.notFound"),
          description: t("client.notFoundMessage"),
          variant: "destructive",
        })
        router.push("/admin/client-management")
      }
    }

    fetchClient()
  }, [clientId, getClientById, router, t, toast])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const result = await updateClient(clientId, formData)
    if (result) {
      toast({
        title: t("client.updateSuccess"),
        description: t("client.updateSuccessMessage"),
      })
      router.push("/admin/client-management")
    } else {
      toast({
        title: t("client.updateError"),
        description: t("client.updateErrorMessage"),
        variant: "destructive",
      })
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t("client.editClient")}</CardTitle>
        <CardDescription>{t("client.updateClientDetails")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">{t("client.name")} *</Label>
            <Input
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder={t("client.namePlaceholder")}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">{t("client.description")}</Label>
            <Textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder={t("client.descriptionPlaceholder")}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="industry">{t("client.industry")}</Label>
            <Input
              id="industry"
              name="industry"
              value={formData.industry}
              onChange={handleChange}
              placeholder={t("client.industryPlaceholder")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="websiteUrl">{t("client.websiteUrl")}</Label>
            <Input
              id="websiteUrl"
              name="websiteUrl"
              type="url"
              value={formData.websiteUrl}
              onChange={handleChange}
              placeholder={t("client.websiteUrlPlaceholder")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="logoUrl">{t("client.logoUrl")}</Label>
            <Input
              id="logoUrl"
              name="logoUrl"
              type="url"
              value={formData.logoUrl}
              onChange={handleChange}
              placeholder={t("client.logoUrlPlaceholder")}
            />
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => router.push("/admin/client-management")}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? t("common.saving") : t("common.save")}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
