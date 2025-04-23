"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Plus } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useLanguage } from "@/contexts/LanguageContext"
import { useRouter } from "next/navigation"
import { AuthCheck } from "@/components/auth/guards/auth-check"
import { useCategoryStore } from "@/store/categoryStore"
import type { Category, Subcategory } from "@/types"

export default function AddCategoryPage() {
  const router = useRouter()
  const { t, language } = useLanguage()
  const { createCategory, isLoading, error } = useCategoryStore()
  const [category, setCategory] = useState<Category>({ name: "", description: "" })
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [formError, setFormError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (!category.name.trim()) {
      setFormError(language === "en" ? "Category name is required" : "Le nom de la catégorie est requis")
      return
    }

    // Validate subcategories
    const invalidSubcategories = subcategories.filter((sub) => !sub.name.trim())
    if (invalidSubcategories.length > 0) {
      setFormError(
        language === "en" ? "All subcategories must have a name" : "Toutes les sous-catégories doivent avoir un nom",
      )
      return
    }

    const newCategory = {
      ...category,
      subcategories: subcategories,
    }

    const result = await createCategory(newCategory)
    if (result) {
      router.push("/admin/categories")
    }
  }

  const addSubcategory = () => {
    setSubcategories([...subcategories, { name: "", description: "" }])
  }

  const updateSubcategory = (index: number, field: keyof Subcategory, value: string) => {
    const updated = [...subcategories]
    updated[index] = { ...updated[index], [field]: value }
    setSubcategories(updated)
  }

  const removeSubcategory = (index: number) => {
    const updated = [...subcategories]
    updated.splice(index, 1)
    setSubcategories(updated)
  }

  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <AuthCheck />
      <h1 className="text-3xl font-bold text-center mb-8 text-primary">
        {language === "en" ? "Add Category" : "Ajouter une Catégorie"}
      </h1>

      <Card className="w-full max-w-3xl mx-auto border-accent">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <CardTitle className="text-2xl font-bold">{t("category.addCategory")}</CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          {(error || formError) && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{formError || error}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-1">
                  {t("category.name")} *
                </label>
                <Input
                  id="name"
                  value={category.name}
                  onChange={(e) => setCategory({ ...category, name: e.target.value })}
                  placeholder={t("category.name")}
                  required
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-medium">{t("category.subcategories")}</h3>
                  <Button type="button" variant="outline" size="sm" onClick={addSubcategory}>
                    <Plus className="h-4 w-4 mr-1" />
                    {t("category.addSubcategory")}
                  </Button>
                </div>

                {subcategories.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t("subcategory.noSubcategories")}</p>
                ) : (
                  <div className="space-y-3">
                    {subcategories.map((subcategory, index) => (
                      <div key={index} className="grid grid-cols-[1fr_auto] gap-2 items-start p-3 border rounded-md">
                        <div>
                          <label className="block text-xs mb-1">{t("subcategory.name")}</label>
                          <Input
                            value={subcategory.name}
                            onChange={(e) => updateSubcategory(index, "name", e.target.value)}
                            placeholder={t("subcategory.name")}
                          />
                        </div>
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="mt-6"
                          onClick={() => removeSubcategory(index)}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="h-4 w-4"
                          >
                            <path d="M3 6h18"></path>
                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                            <line x1="10" y1="11" x2="10" y2="17"></line>
                            <line x1="14" y1="11" x2="14" y2="17"></line>
                          </svg>
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex justify-end space-x-2">
              <Button type="button" variant="outline" onClick={() => router.push("/admin/categories")}>
                {t("category.cancel")}
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    {language === "en" ? "Saving..." : "Enregistrement..."}
                  </>
                ) : (
                  t("category.save")
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  )
}
