"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Plus, Loader2, Search, X } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useLanguage } from "@/contexts/LanguageContext"
import { useRouter } from "next/navigation"
import { ActionButtons } from "@/components/ui/actions/action-buttons"
import { AuthCheck } from "@/components/auth/guards/auth-check"
import { useSubcategoryStore } from "@/store/subcategoryStore"
import { useCategoryStore } from "@/store/categoryStore"
import type { Subcategory } from "@/types"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

export default function SubcategoriesPage() {
  const router = useRouter()
  const { t, language } = useLanguage()
  const { subcategories, isLoading, error, fetchSubcategories, updateSubcategory, deleteSubcategory } =
    useSubcategoryStore()
  const { categories, fetchCategories } = useCategoryStore()
  const [editingSubcategory, setEditingSubcategory] = useState<Subcategory | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isClientLoaded, setIsClientLoaded] = useState(false)

  const [searchTerm, setSearchTerm] = useState("")
  const [sortField, setSortField] = useState<"name" | "id">("name")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")

  // Filter and sort subcategories
  const filteredSubcategories = subcategories
    .filter((subcategory) => subcategory.name.toLowerCase().includes(searchTerm.toLowerCase()))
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

  useEffect(() => {
    setIsClientLoaded(true)
    fetchSubcategories()
    fetchCategories()
  }, [fetchSubcategories, fetchCategories])

  const handleEdit = (subcategory: Subcategory) => {
    setEditingSubcategory(subcategory)
    setIsDialogOpen(true)
  }

  const handleDelete = (subcategoryId: number) => {
    if (confirm(t("subcategory.confirmDelete"))) {
      deleteSubcategory(subcategoryId)
    }
  }

  const handleSave = () => {
    if (editingSubcategory && editingSubcategory.id) {
      updateSubcategory(editingSubcategory.id, editingSubcategory)
      setIsDialogOpen(false)
    }
  }

  // Get category name by ID
  const getCategoryName = (categoryId?: number) => {
    if (!categoryId) return "-"
    const category = categories.find((c) => c.id === categoryId)
    return category ? category.name : "-"
  }

  if (!isClientLoaded || isLoading) {
    return (
      <Card className="w-full border-accent">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-bold">{t("subcategory.management")}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="flex justify-center items-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">{t("subcategory.loading")}</p>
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
              <CardTitle className="text-2xl font-bold">{t("subcategory.management")}</CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {t("subcategory.subcategories")} ({subcategories.length})
              </p>
            </div>
            <Button onClick={() => router.push("/admin/subcategories/add")} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              {t("subcategory.addSubcategory")}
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
              placeholder={t("subcategory.search")}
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
                    {t("subcategory.name")}
                    {sortField === "name" && <span className="ml-1">{sortDirection === "asc" ? "↑" : "↓"}</span>}
                  </TableHead>
                  <TableHead>{t("subcategory.category")}</TableHead>
                  <TableHead className="text-right">{t("subcategory.actions")}</TableHead>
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
                ) : filteredSubcategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8">
                      {searchTerm ? t("subcategory.noSearchResults") : t("subcategory.noSubcategories")}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredSubcategories.map((subcategory) => (
                    <TableRow key={subcategory.id}>
                      <TableCell>{subcategory.id}</TableCell>
                      <TableCell className="font-medium">{subcategory.name}</TableCell>
                      <TableCell>{getCategoryName(subcategory.categoryId)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <ActionButtons
                            onEdit={() => handleEdit(subcategory)}
                            onDelete={() => handleDelete(subcategory.id!)}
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
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{t("subcategory.editSubcategory")}</DialogTitle>
              </DialogHeader>
              {editingSubcategory && (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium mb-1">
                      {t("subcategory.name")}
                    </label>
                    <Input
                      id="name"
                      value={editingSubcategory.name}
                      onChange={(e) => setEditingSubcategory({ ...editingSubcategory, name: e.target.value })}
                    />
                  </div>
                  <div>
                    <label htmlFor="category" className="block text-sm font-medium mb-1">
                      {t("subcategory.category")}
                    </label>
                    <Select
                      value={editingSubcategory.categoryId?.toString() || ""}
                      onValueChange={(value) =>
                        setEditingSubcategory({ ...editingSubcategory, categoryId: Number.parseInt(value) })
                      }
                    >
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
                </div>
              )}
              <div className="flex justify-end space-x-2 mt-4">
                <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                  {t("subcategory.cancel")}
                </Button>
                <Button onClick={handleSave}>{t("subcategory.save")}</Button>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </main>
  )
}
