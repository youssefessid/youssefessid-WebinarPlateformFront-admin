"use client"

import { useState, useEffect } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { DataTable } from "@/components/ui/data-table"
import { SubcategoryDialog } from "@/components/subcategories/subcategory-dialog"
import { useToast } from "@/hooks/use-toast"
import type { Subcategory } from "@/types/subcategory"
import type { Category } from "@/types/category"
import {
  getSubcategories,
  createSubcategory,
  updateSubcategory,
  deleteSubcategory,
} from "@/services/subcategory-service"
import { getCategories } from "@/services/category-service"
import { RefreshCw, Plus, Search, Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

export function SubcategoriesTable() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const [subcategories, setSubcategories] = useState<Subcategory[]>([])
  const [filteredSubcategories, setFilteredSubcategories] = useState<Subcategory[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentSubcategory, setCurrentSubcategory] = useState<Subcategory | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    fetchData()
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredSubcategories(subcategories)
    } else {
      const lowercaseQuery = searchQuery.toLowerCase()
      const filtered = subcategories.filter(
        (subcategory) =>
          subcategory.name.toLowerCase().includes(lowercaseQuery) ||
          (subcategory.categoryId &&
            categories
              .find((c) => c.id === subcategory.categoryId)
              ?.name.toLowerCase()
              .includes(lowercaseQuery)),
      )
      setFilteredSubcategories(filtered)
    }
  }, [searchQuery, subcategories, categories])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [subcategoriesData, categoriesData] = await Promise.all([getSubcategories(), getCategories()])
      const validSubcategories: Subcategory[] = subcategoriesData.map((sub: Subcategory) => ({
        ...sub,
        categoryId: sub.categoryId ?? (categoriesData.length > 0 ? categoriesData[0].id : null), 
      }))
      setSubcategories(validSubcategories)
      setFilteredSubcategories(validSubcategories)
      setCategories(categoriesData || [])
    } catch (error) {
      console.error("Error fetching data:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("fetchError"),
      })
      setSubcategories([])
      setFilteredSubcategories([])
      setCategories([])
    } finally {
      setIsLoading(false)
    }
  }

  const columns = [
    { key: "name", title: t("subcategories.name") },
    {
      key: "categoryId",
      title: t("subcategories.parentCategory"),
      render: (subcategory: Subcategory) => {
        const category = categories.find((c) => c.id === subcategory.categoryId)
        return category ? category.name : t("subcategories.noCategory")
      },
    },
  ]

  const handleAdd = () => {
    setCurrentSubcategory(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (subcategory: Subcategory) => {
    setCurrentSubcategory(subcategory)
    setIsDialogOpen(true)
  }

  const handleDelete = async (subcategory: Subcategory) => {
    try {
      await deleteSubcategory(subcategory.id)
      setSubcategories(subcategories.filter((s) => s.id !== subcategory.id))
      setFilteredSubcategories(filteredSubcategories.filter((s) => s.id !== subcategory.id))
      toast({
        title: t("common.success"),
        description: `${subcategory.name} ${t("common.deleted").toLowerCase()}`,
      })
    } catch (error) {
      console.error("Error deleting subcategory:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("deleteError"),
      })
    }
  }

  const handleSave = async (subcategory: Partial<Subcategory>) => {
    try {
      if (currentSubcategory?.id) {
        const updatedSubcategory = await updateSubcategory(currentSubcategory.id, subcategory)
        setSubcategories(subcategories.map((s) => (s.id === currentSubcategory.id ? updatedSubcategory : s)))
        setFilteredSubcategories(
          filteredSubcategories.map((s) => (s.id === currentSubcategory.id ? updatedSubcategory : s)),
        )
        toast({
          title: t("common.success"),
          description: `${updatedSubcategory.name} ${t("common.updated").toLowerCase()}`,
        })
      } else {
        if (!subcategory.categoryId) {
          toast({
            variant: "destructive",
            title: t("common.error"),
            description: t("categoryRequired"),
          })
          return
        }
        const newSubcategory = await createSubcategory(subcategory.categoryId, subcategory)
        setSubcategories([...subcategories, newSubcategory])
        setFilteredSubcategories([...filteredSubcategories, newSubcategory])
        toast({
          title: t("common.success"),
          description: `${newSubcategory.name} ${t("common.created").toLowerCase()}`,
        })
      }
      setIsDialogOpen(false)
    } catch (error) {
      console.error("Error saving subcategory:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("saveError"),
      })
    }
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>{t("subcategories.management")}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("common.search")}
                className="pl-8"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <Button variant="outline" size="icon" onClick={fetchData} disabled={isLoading} title={t("common.refresh")}>
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            {t("subcategories.add")}
          </Button>
        </div>
        <DataTable
          data={filteredSubcategories}
          columns={columns}
          onEdit={handleEdit}
          onDelete={handleDelete}
          isLoading={isLoading}
        />
      </CardContent>
      <SubcategoryDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        subcategory={currentSubcategory}
        onSave={handleSave}
        categories={categories}
      />
    </Card>
  )
}