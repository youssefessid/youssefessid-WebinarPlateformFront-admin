/*"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

interface SubcategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  subcategory: any
  onSave: (subcategory: any) => void
  categories: { id: string; name: string }[]
}

export function SubcategoryDialog({ open, onOpenChange, subcategory, onSave, categories }: SubcategoryDialogProps) {
  const { t } = useLanguage()
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    categoryId: "",
  })

  useEffect(() => {
    if (subcategory) {
      setFormData(subcategory)
    } else {
      setFormData({
        id: "",
        name: "",
        categoryId: categories && categories.length > 0 ? categories[0].id : "",
      })
    }
  }, [subcategory, categories])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleCategoryChange = (value: string) => {
    setFormData((prev) => ({ ...prev, categoryId: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSave(formData)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{subcategory ? t("subcategories.edit") : t("subcategories.add")}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">{t("subcategories.name")}</Label>
              <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="categoryId">{t("subcategories.parentCategory")}</Label>
              <Select value={formData.categoryId} onValueChange={handleCategoryChange}>
                <SelectTrigger>
                  <SelectValue placeholder={t("subcategories.selectCategory")} />
                </SelectTrigger>
                <SelectContent>
                  {!categories || categories.length === 0 ? (
                    <SelectItem value="loading" disabled>
                      {t("subcategories.noCategory")}
                    </SelectItem>
                  ) : (
                    categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit">{t("common.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
*/
"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Subcategory } from "@/types/subcategory"
import { toast } from "../ui/use-toast"

interface SubcategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  subcategory: Partial<Subcategory> | null
  onSave: (subcategory: Partial<Subcategory>) => void
  categories: { id: string; name: string }[]
}

export function SubcategoryDialog({ open, onOpenChange, subcategory, onSave, categories }: SubcategoryDialogProps) {
  const { t } = useLanguage()
  const [formData, setFormData] = useState({
    id: "",
    name: "",
    categoryId: "",
  })

  useEffect(() => {
    if (subcategory) {
      setFormData({
        id: subcategory.id || "",
        name: subcategory.name || "",
        categoryId: subcategory.categoryId || (categories.length > 0 ? categories[0].id : ""),
      })
    } else {
      setFormData({
        id: "",
        name: "",
        categoryId: categories.length > 0 ? categories[0].id : "",
      })
    }
  }, [subcategory, categories])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleCategoryChange = (value: string) => {
    setFormData((prev) => ({ ...prev, categoryId: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!formData.categoryId) {
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("categoryRequired"),
      })
      return
    }
    onSave(formData)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{subcategory ? t("subcategories.edit") : t("subcategories.add")}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">{t("subcategories.name")}</Label>
              <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="categoryId">{t("subcategories.parentCategory")}</Label>
              <Select value={formData.categoryId} onValueChange={handleCategoryChange} required>
                <SelectTrigger>
                  <SelectValue placeholder={t("subcategories.selectCategory")} />
                </SelectTrigger>
                <SelectContent>
                  {categories.length === 0 ? (
                    <SelectItem value="" disabled>
                      {t("subcategories.noCategory")}
                    </SelectItem>
                  ) : (
                    categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit">{t("common.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}