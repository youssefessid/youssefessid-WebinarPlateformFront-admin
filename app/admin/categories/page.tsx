"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Plus, Loader2, Search, X } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useLanguage } from "@/contexts/LanguageContext"
import { useRouter } from "next/navigation"
import { ActionButtons } from "@/components/ui/actions/action-buttons"
import { AuthCheck } from "@/components/auth/guards/auth-check"
import { useCategoryStore } from "@/store/categoryStore"
import type { Category, Subcategory } from "@/types"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function CategoriesPage() {
  const router = useRouter()
  const { t, language } = useLanguage()
  const { categories, isLoading, error, fetchCategories, updateCategory, deleteCategory } = useCategoryStore()
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isClientLoaded, setIsClientLoaded] = useState(false)
  const [newSubcategories, setNewSubcategories] = useState<Subcategory[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [sortField, setSortField] = useState<"name" | "id">("name")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")

  useEffect(() => {
    setIsClientLoaded(true)
    fetchCategories()
  }, [fetchCategories])

  const handleEdit = (category: Category) => {
    setEditingCategory(category)
    setNewSubcategories(category.subcategories || [])
    setIsDialogOpen(true)
  }

  const handleDelete = (categoryId: number) => {
    if (confirm(t("category.confirmDelete"))) {
      deleteCategory(categoryId)
    }
  }

  const handleSave = () => {
    if (editingCategory) {
      const updatedCategory = {
        ...editingCategory,
        subcategories: newSubcategories,
      }
      updateCategory(editingCategory.id!, updatedCategory)
      setIsDialogOpen(false)
    }
  }

  const handleViewDetails = (category: Category) => {
    router.push(`/admin/categories/${category.id}`)
  }

  const addSubcategory = () => {
    setNewSubcategories([...newSubcategories, { name: "" }])
  }

  const updateSubcategory = (index: number, field: keyof Subcategory, value: string) => {
    const updated = [...newSubcategories]
    updated[index] = { ...updated[index], [field]: value }
    setNewSubcategories(updated)
  }

  const removeSubcategory = (index: number) => {
    const updated = [...newSubcategories]
    updated.splice(index, 1)
    setNewSubcategories(updated)
  }

  // Filter and sort categories
  const filteredCategories = categories
    .filter((category) => category.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      const aValue = a[sortField] || ""
      const bValue = b[sortField] || ""

      if (sortDirection === "asc") {
        return aValue > bValue ? 1 : -1
      } else {
        return aValue < bValue ? 1 : -1
      }
    })

  const handleSort = (field: "name" | "id") => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }

  if (!isClientLoaded || isLoading) {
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

  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <AuthCheck />
      <Card className="w-full border-accent">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <CardTitle className="text-2xl font-bold">{t("category.management")}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {t("category.categories")} ({categories.length})
              </p>
            </div>
            <Button onClick={() => router.push("/admin/categories/add")} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              {t("category.addCategory")}
            </Button>
          </div>
        </CardHeader>
        <CardContent className="p-6">
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <div className="relative w-full mb-6">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t("category.search")}
              className="pl-8 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="rounded-md border w-full">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">ID</TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort("name")}>
                    {t("category.name")}
                    {sortField === "name" && <span className="ml-1">{sortDirection === "asc" ? "↑" : "↓"}</span>}
                  </TableHead>
                  <TableHead>{t("category.subcategories")}</TableHead>
                  <TableHead className="text-right">{t("category.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={4} className="h-24 text-center">
                      <div className="flex justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredCategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8">
                      {searchTerm ? t("category.noSearchResults") : t("category.noCategories")}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCategories.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell>{category.id}</TableCell>
                      <TableCell className="font-medium">{category.name}</TableCell>
                      <TableCell>{(category.subcategories?.length || 0).toString()}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <ActionButtons
                            onView={() => handleViewDetails(category)}
                            onEdit={() => handleEdit(category)}
                            onDelete={() => handleDelete(category.id!)}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogContent className="max-w-3xl">
              <DialogHeader>
                <DialogTitle>{t("category.editCategory")}</DialogTitle>
              </DialogHeader>
              {editingCategory && (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium mb-1">
                      {t("category.name")}
                    </label>
                    <Input
                      id="name"
                      value={editingCategory.name}
                      onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })}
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

                    {newSubcategories.length === 0 ? (
                      <p className="text-sm text-muted-foreground">{t("subcategory.noSubcategories")}</p>
                    ) : (
                      <div className="space-y-3">
                        {newSubcategories.map((subcategory, index) => (
                          <div
                            key={index}
                            className="grid grid-cols-[1fr_auto] gap-2 items-start p-3 border rounded-md"
                          >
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
              )}
              <div className="flex justify-end space-x-2 mt-4">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  {t("category.cancel")}
                </Button>
                <Button onClick={handleSave}>{t("category.save")}</Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </main>
  )
}
