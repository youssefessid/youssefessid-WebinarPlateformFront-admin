"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/contexts/LanguageContext"
import { useSubcategoryStore } from "@/store/subcategoryStore"
import { useCategoryStore } from "@/store/categoryStore"
import { useEffect } from "react"
import { Loader2 } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

export default function AddSubcategoryPage() {
  const router = useRouter()
  const { t } = useLanguage()
  const { createSubcategory, isLoading, error } = useSubcategoryStore()
  const { categories, fetchCategories, isLoading: categoriesLoading } = useCategoryStore()

  const [name, setName] = useState("")
  const [categoryId, setCategoryId] = useState<string>("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    if (!name || !categoryId) {
      alert(t("subcategory.fillAllFields"))
      setIsSubmitting(false)
      return
    }

    try {
      await createSubcategory(Number.parseInt(categoryId), { name })
      router.push("/admin/subcategories")
    } catch (error) {
      console.error("Error creating subcategory:", error)
      setIsSubmitting(false)
    }
  }

  if (categoriesLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <h1 className="text-3xl font-bold text-center mb-8 text-primary">{t("subcategory.addSubcategory")}</h1>

      <Card className="max-w-2xl mx-auto">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <CardTitle>{t("subcategory.addSubcategory")}</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-1">
                {t("subcategory.name")}
              </label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("subcategory.name")}
                required
              />
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-medium mb-1">
                {t("subcategory.category")}
              </label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder={t("subcategory.selectCategory")} />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id!.toString()}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end space-x-2 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push("/admin/subcategories")}
                disabled={isSubmitting}
              >
                {t("subcategory.cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting || isLoading}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    {t("subcategory.adding")}
                  </>
                ) : (
                  t("subcategory.save")
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
