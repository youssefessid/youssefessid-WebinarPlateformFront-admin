"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useLanguage } from "@/contexts/LanguageContext"
import { useRouter } from "next/navigation"
import { DataTable } from "@/components/ui/data-display/data-table"
import { ActionButtons } from "@/components/ui/actions/action-buttons"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { AuthCheck } from "@/components/auth/guards/auth-check"
import { useCategoryStore } from "@/store/categoryStore"
import { useSubcategoryStore } from "@/store/subcategoryStore"
import type { Category, Subcategory } from "@/types"
import { ArrowLeft, Plus, Loader2 } from "lucide-react"

export default function CategoryDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter()
  const { t, language } = useLanguage()
  const { getCategoryById, isLoading: categoryLoading, error: categoryError } = useCategoryStore()
  const { deleteSubcategory, isLoading: subcategoryLoading, error: subcategoryError } = useSubcategoryStore()
  const [category, setCategory] = useState<Category | null>(null)
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      try {
        const categoryData = await getCategoryById(Number.parseInt(params.id))
        if (categoryData) {
          setCategory(categoryData)
          setSubcategories(categoryData.subcategories || [])
        } else {
          setError(language === "en" ? "Category not found" : "Catégorie non trouvée")
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [params.id, getCategoryById, language])

  const handleDeleteSubcategory = async (subcategoryId: number) => {
    if (confirm(t("subcategory.confirmDelete"))) {
      const success = await deleteSubcategory(subcategoryId)
      if (success) {
        setSubcategories(subcategories.filter((s) => s.id !== subcategoryId))
      }
    }
  }

  const handleEditSubcategory = (subcategory: Subcategory) => {
    router.push(`/admin/subcategories/${subcategory.id}/edit`)
  }

  // Define table columns for subcategories
  const columns = [
    {
      key: "name",
      header: t("subcategory.name"),
      cell: (subcategory: Subcategory) => subcategory.name,
      enableSorting: true,
      enableFiltering: true,
    },
    {
      key: "actions",
      header: t("subcategory.actions"),
      cell: (subcategory: Subcategory) => (
        <ActionButtons
          onEdit={() => handleEditSubcategory(subcategory)}
          onDelete={() => handleDeleteSubcategory(subcategory.id!)}
        />
      ),
      enableSorting: false,
      enableFiltering: false,
    },
  ]

  if (isLoading || categoryLoading) {
    return (
      <Card className="w-full border-accent">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-bold">{t("category.management")}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="flex justify-center items-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">{t("category.loading")}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error || categoryError) {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertDescription>{error || categoryError}</AlertDescription>
      </Alert>
    )
  }

  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <AuthCheck />
      <div className="flex items-center mb-6">
        <Button variant="ghost" onClick={() => router.push("/admin/categories")} className="mr-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          {t("category.management")}
        </Button>
        <h1 className="text-3xl font-bold text-primary">{category?.name}</h1>
      </div>

      <Card className="w-full border-accent">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-bold">{t("category.subcategories")}</CardTitle>
            <Button
              onClick={() => router.push(`/admin/subcategories/add?categoryId=${category?.id}`)}
              className="flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              {t("category.addSubcategory")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-4 mt-4">
            {subcategoryError && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{subcategoryError}</AlertDescription>
              </Alert>
            )}

            {subcategoryLoading ? (
              <div className="flex justify-center items-center py-12">
                <LoadingSpinner text={t("subcategory.loading")} />
              </div>
            ) : (
              <DataTable
                data={subcategories}
                columns={columns}
                keyExtractor={(subcategory) => subcategory.id!.toString()}
                emptyMessage={t("subcategory.noSubcategories")}
              />
            )}
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
