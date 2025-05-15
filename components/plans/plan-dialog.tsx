"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"

interface PlanDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  plan: any
  onSave: (plan: any) => void
  isSaving?: boolean
}

export function PlanDialog({ open, onOpenChange, plan, onSave, isSaving = false }: PlanDialogProps) {
  const { t } = useLanguage()
  const [formData, setFormData] = useState({
    id: "",
    name: "Basic",
    planType: "BASIC", 
    description: "",
    maxTeamMembers: 0,
    maxWebinarsPerWeek: 0, 
    maxWebinars: 0, 
    monthlyPrice: 0, 
    price: 0, 
    features: "",
    status: "active", 
  })

  useEffect(() => {
    if (plan) {
      setFormData({
        id: plan.id || "",
        name: plan.name || plan.planType || "Basic",
        planType: plan.planType || "BASIC",
        description: plan.description || "",
        maxTeamMembers: plan.maxTeamMembers || 0,
        maxWebinarsPerWeek: plan.maxWebinarsPerWeek || plan.maxWebinars || 0,
        maxWebinars: plan.maxWebinars || plan.maxWebinarsPerWeek || 0,
        monthlyPrice: plan.monthlyPrice || plan.price || 0,
        price: plan.price || plan.monthlyPrice || 0,
        features: plan.features || "",
        status: plan.status || "active",
      })
    } else {
      setFormData({
        id: "",
        name: "Basic",
        planType: "BASIC",
        description: "",
        maxTeamMembers: 0,
        maxWebinarsPerWeek: 0,
        maxWebinars: 0,
        monthlyPrice: 0,
        price: 0,
        features: "",
        status: "active",
      })
    }
  }, [plan])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => {
      const updatedData = {
        ...prev,
        [name]:
          name === "maxTeamMembers" ||
          name === "maxWebinarsPerWeek" ||
          name === "maxWebinars" ||
          name === "monthlyPrice" ||
          name === "price"
            ? Number.parseFloat(value) || 0
            : value,
      }


      if (name === "maxWebinarsPerWeek") {
        updatedData.maxWebinars = Number.parseFloat(value) || 0
      } else if (name === "maxWebinars") {
        updatedData.maxWebinarsPerWeek = Number.parseFloat(value) || 0
      } else if (name === "monthlyPrice") {
        updatedData.price = Number.parseFloat(value) || 0
      } else if (name === "price") {
        updatedData.monthlyPrice = Number.parseFloat(value) || 0
      } else if (name === "name") {
        updatedData.planType = value.toUpperCase()
      } else if (name === "planType") {
        updatedData.name = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
      }

      return updatedData
    })
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => {
      const updatedData = {
        ...prev,
        [name]: value,
      }


      if (name === "name") {
        updatedData.planType = value.toUpperCase()
      } else if (name === "planType") {
        updatedData.name = value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
      }

      return updatedData
    })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{plan ? t("plans.edit") : t("plans.add")}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">{t("plans.type")}</Label>
              <Select value={formData.name} onValueChange={(value) => handleSelectChange("name", value)}>
                <SelectTrigger>
                  <SelectValue placeholder={t("plans.selectType")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Basic">{t("plans.basic")}</SelectItem>
                  <SelectItem value="Pro">{t("plans.pro")}</SelectItem>
                  <SelectItem value="Enterprise">{t("plans.enterprise")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">{t("clients.description")}</Label>
              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="maxTeamMembers">{t("plans.maxTeamMembers")}</Label>
                <Input
                  id="maxTeamMembers"
                  name="maxTeamMembers"
                  type="number"
                  min="1"
                  value={formData.maxTeamMembers}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="maxWebinars">{t("plans.maxWebinarsPerWeek")}</Label>
                <Input
                  id="maxWebinars"
                  name="maxWebinars"
                  type="number"
                  min="1"
                  value={formData.maxWebinars}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="price">{t("plans.monthlyPrice")}</Label>
              <Input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                value={formData.price}
                onChange={handleChange}
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="features">{t("plans.features")}</Label>
              <Textarea
                id="features"
                name="features"
                value={formData.features}
                onChange={handleChange}
                rows={3}
                placeholder="Enter features separated by commas"
              />
            </div>
            {plan && plan.id && (
              <div className="grid gap-2">
                <Label htmlFor="status">{t("status.status")}</Label>
                <Select value={formData.status} onValueChange={(value) => handleSelectChange("status", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("status.selectStatus")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">{t("status.active")}</SelectItem>
                    <SelectItem value="inactive">{t("status.inactive")}</SelectItem>
                    <SelectItem value="expired">{t("status.expired")}</SelectItem>
                    <SelectItem value="cancelled">{t("status.cancelled")}</SelectItem>
                    <SelectItem value="paid">{t("status.paid")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
              {t("common.cancel")}
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("common.saving")}
                </>
              ) : (
                t("common.save")
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
