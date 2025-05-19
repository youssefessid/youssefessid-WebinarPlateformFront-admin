"use client"

import { useState, useEffect } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import type { Subcategory } from "@/types/subcategory"
import type { Category } from "@/types/category"

interface SubcategoryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  subcategory: Subcategory | null
  onSave: (subcategory: Partial<Subcategory>) => void
  categories: Category[]
}

export function SubcategoryDialog({ open, onOpenChange, subcategory, onSave, categories }: SubcategoryDialogProps) {
  const { t } = useLanguage()
  const [name, setName] = useState("")
  const [categoryId, setCategoryId] = useState<string>("")
  const [errors, setErrors] = useState<{ name?: string; categoryId?: string }>({})

  useEffect(() => {
    if (open) {
      if (subcategory) {
        setName(subcategory.name)
        setCategoryId(subcategory.category?.id?.toString() || subcategory.categoryId?.toString() || "")
      } else {
        setName("")
        setCategoryId(categories.length > 0 ? categories[0].id.toString() : "")
      }
      setErrors({})
    }
  }, [open, subcategory, categories])

  const validateForm = () => {
    const newErrors: { name?: string; categoryId?: string } = {}
    if (!name.trim()) {
      newErrors.name = t("validation.required")
    }
    if (!categoryId) {
      newErrors.categoryId = t("validation.required")
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = () => {
    if (validateForm()) {
      onSave({
        id: subcategory?.id,
        name,
        categoryId: Number(categoryId),
      })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{t("subcategories.add")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              {t("subcategories.name")}
            </Label>
            <div className="col-span-3">
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={errors.name ? "border-red-500" : ""}
              />
              {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="category" className="text-right">
              {t("subcategories.parentCategory")}
            </Label>
            <div className="col-span-3">
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger id="category" className={errors.categoryId ? "border-red-500" : ""}>
                  <SelectValue placeholder={t("subcategories.selectCategory")} />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id.toString()}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.categoryId && <p className="text-red-500 text-sm mt-1">{errors.categoryId}</p>}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSave}>{t("common.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
