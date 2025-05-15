"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface TagDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tag: any
  onSave: (tag: any) => void
}

export function TagDialog({ open, onOpenChange, tag, onSave }: TagDialogProps) {
  const { t } = useLanguage()
  const [formData, setFormData] = useState({
    id: "",
    name: "",
  })

  useEffect(() => {
    if (tag) {
      setFormData(tag)
    } else {
      setFormData({
        id: "",
        name: "",
      })
    }
  }, [tag])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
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
            <DialogTitle>{tag ? t("tags.edit") : t("tags.add")}</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">{t("tags.name")}</Label>
              <Input id="name" name="name" value={formData.name} onChange={handleChange} required />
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
