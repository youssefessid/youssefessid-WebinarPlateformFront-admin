"use client"

import { useState, useEffect } from "react"
import { useLanguage } from "@/contexts/LanguageContext"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Pencil, Trash2, Plus, Search, X, Loader2 } from "lucide-react"
import { useTagStore } from "@/store/tagStore"
import { useToast } from "@/components/ui/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

// Define Tag type inline to avoid potential import issues
type Tag = {
  id: number
  name: string
}

export default function TagsPage() {
  const { t } = useLanguage()
  const { tags, isLoading, error, fetchTags, createTag, updateTag, deleteTag } = useTagStore()
  const { toast } = useToast()

  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [currentTag, setCurrentTag] = useState<Tag | null>(null)
  const [newTagName, setNewTagName] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [sortField, setSortField] = useState<"name" | "id">("name")
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Fetch tags on component mount
  useEffect(() => {
    fetchTags()
  }, [fetchTags])

  // Filter and sort tags
  const filteredTags = tags
    .filter((tag) => tag.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      const aValue = a[sortField]
      const bValue = b[sortField]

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

  const handleAddTag = async () => {
    if (!newTagName.trim()) return

    setIsSubmitting(true)
    const result = await createTag({ name: newTagName.trim() })
    setIsSubmitting(false)

    if (result) {
      setNewTagName("")
      setIsAddDialogOpen(false)
      toast({
        title: t("tag.addSuccess"),
        description: t("tag.addSuccessMessage"),
      })
    } else {
      toast({
        title: t("tag.error"),
        description: t("tag.addError"),
        variant: "destructive",
      })
    }
  }

  const handleEditTag = async () => {
    if (!currentTag || !newTagName.trim()) return

    setIsSubmitting(true)
    const result = await updateTag(currentTag.id, { name: newTagName.trim() })
    setIsSubmitting(false)

    if (result) {
      setIsEditDialogOpen(false)
      toast({
        title: t("tag.updateSuccess"),
        description: t("tag.updateSuccessMessage"),
      })
    } else {
      toast({
        title: t("tag.error"),
        description: t("tag.updateError"),
        variant: "destructive",
      })
    }
  }

  const handleDeleteTag = async () => {
    if (!currentTag) return

    setIsSubmitting(true)
    const success = await deleteTag(currentTag.id)
    setIsSubmitting(false)

    if (success) {
      setIsDeleteDialogOpen(false)
      toast({
        title: t("tag.deleteSuccess"),
        description: t("tag.deleteSuccessMessage"),
      })
    } else {
      toast({
        title: t("tag.error"),
        description: t("tag.deleteError"),
        variant: "destructive",
      })
    }
  }

  const openEditDialog = (tag: Tag) => {
    setCurrentTag(tag)
    setNewTagName(tag.name)
    setIsEditDialogOpen(true)
  }

  const openDeleteDialog = (tag: Tag) => {
    setCurrentTag(tag)
    setIsDeleteDialogOpen(true)
  }

  // Show error state
  if (error) {
    return (
      <div className="container mx-auto py-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("tag.management")}</CardTitle>
            <CardDescription>{t("tag.error")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-8">
              <p className="mb-4 text-center text-destructive">{error}</p>
              <Button onClick={() => fetchTags()}>{t("tag.retry")}</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{t("tag.management")}</CardTitle>
            <CardDescription>
              {t("tag.title")} ({filteredTags.length})
            </CardDescription>
          </div>
          <Button onClick={() => setIsAddDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            {t("tag.addTag")}
          </Button>
        </CardHeader>
        <CardContent>
          <div className="mb-4 flex items-center gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder={t("tag.search")}
                className="pl-8"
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
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[100px]">ID</TableHead>
                  <TableHead className="cursor-pointer" onClick={() => handleSort("name")}>
                    {t("tag.name")}
                    {sortField === "name" && <span className="ml-1">{sortDirection === "asc" ? "↑" : "↓"}</span>}
                  </TableHead>
                  <TableHead className="text-right">{t("tag.actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={3} className="h-24 text-center">
                      <div className="flex justify-center">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      </div>
                    </TableCell>
                  </TableRow>
                ) : filteredTags.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center py-8">
                      {searchTerm ? t("tag.noSearchResults") : t("tag.noTags")}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredTags.map((tag) => (
                    <TableRow key={tag.id}>
                      <TableCell>{tag.id}</TableCell>
                      <TableCell className="font-medium">{tag.name}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openEditDialog(tag)}>
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => openDeleteDialog(tag)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add Tag Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("tag.addTag")}</DialogTitle>
            <DialogDescription>{t("tag.addTagDescription")}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">{t("tag.name")}</Label>
              <Input
                id="name"
                value={newTagName}
                onChange={(e) => setNewTagName(e.target.value)}
                placeholder={t("tag.namePlaceholder")}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddDialogOpen(false)} disabled={isSubmitting}>
              {t("tag.cancel")}
            </Button>
            <Button onClick={handleAddTag} disabled={isSubmitting || !newTagName.trim()}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("tag.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Tag Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("tag.editTag")}</DialogTitle>
            <DialogDescription>{t("tag.editTagDescription")}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">{t("tag.name")}</Label>
              <Input id="edit-name" value={newTagName} onChange={(e) => setNewTagName(e.target.value)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)} disabled={isSubmitting}>
              {t("tag.cancel")}
            </Button>
            <Button onClick={handleEditTag} disabled={isSubmitting || !newTagName.trim()}>
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("tag.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("tag.confirmDeleteTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("tag.confirmDelete")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isSubmitting}>{t("tag.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteTag}
              className="bg-destructive text-destructive-foreground"
              disabled={isSubmitting}
            >
              {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {t("tag.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
