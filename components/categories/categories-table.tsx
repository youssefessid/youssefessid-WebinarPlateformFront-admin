"use client"

import { useState, useEffect } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { DataTable } from "@/components/ui/data-table"
import { CategoryDialog } from "@/components/categories/category-dialog"
import { useToast } from "@/hooks/use-toast"
import type { Category } from "@/types/category"
import { getCategories, createCategory, updateCategory, deleteCategory } from "@/services/category-service"
import { RefreshCw, Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function CategoriesTable() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const [categories, setCategories] = useState<Category[]>([])
  const [filteredCategories, setFilteredCategories] = useState<Category[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentCategory, setCurrentCategory] = useState<Category | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    fetchCategories()
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredCategories(categories)
    } else {
      const lowercaseQuery = searchQuery.toLowerCase()
      const filtered = categories.filter((category) => category.name.toLowerCase().includes(lowercaseQuery))
      setFilteredCategories(filtered)
    }
  }, [searchQuery, categories])

  const fetchCategories = async () => {
    setIsLoading(true)
    try {
      const data = await getCategories()
      setCategories(data)
      setFilteredCategories(data)
    } catch (error) {
      console.error("Error fetching categories:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("fetchError"),
      })
    } finally {
      setIsLoading(false)
    }
  }

  const columns = [{ key: "name", title: t("categories.name") }]

  const handleAdd = () => {
    setCurrentCategory(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (category: any) => {
    setCurrentCategory(category)
    setIsDialogOpen(true)
  }

  const handleDelete = async (category: any) => {
    try {
      await deleteCategory(Number(category.id))
      setCategories(categories.filter((c) => c.id !== category.id))
      toast({
        title: t("common.success"),
        description: `${category.name} ${t("common.deleted").toLowerCase()}`,
      })
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: error?.message || t("common.error"),
      })
    }
  }

  const handleSave = async (category: any) => {
    try {
      if (category.id) {
        await updateCategory(Number(category.id), category)
        setCategories(categories.map((c) => (c.id === category.id ? category : c)))
        toast({
          title: t("common.success"),
          description: `${category.name} ${t("common.updated").toLowerCase()}`,
        })
      } else {
        const newCategory = await createCategory(category)
        setCategories([...categories, newCategory])
        toast({
          title: t("common.success"),
          description: `${category.name} ${t("common.created").toLowerCase()}`,
        })
      }
      setIsDialogOpen(false)
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: error?.message || t("saveError"),
      })
    }
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>{t("categories.management")}</CardTitle>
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
            <Button
              variant="outline"
              size="icon"
              onClick={fetchCategories}
              disabled={isLoading}
              title={t("common.refresh")}
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            {t("categories.add")}
          </Button>
        </div>

        <div className="rounded-md border">
          <DataTable
            data={filteredCategories}
            columns={columns}
            onEdit={handleEdit}
            onDelete={handleDelete}
            isLoading={isLoading}
          />
        </div>
      </CardContent>

      <CategoryDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        category={currentCategory}
        onSave={handleSave}
      />
    </Card>
  )
}
