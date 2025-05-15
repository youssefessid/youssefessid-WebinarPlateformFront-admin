"use client"

import { useState, useEffect } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { DataTable } from "@/components/ui/data-table"
import { TagDialog } from "@/components/tags/tag-dialog"
import { useToast } from "@/hooks/use-toast"
import type { Tag } from "@/types/tag"
import { getTags, createTag, updateTag, deleteTag } from "@/services/tag-service"
import { RefreshCw, Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function TagsTable() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const [tags, setTags] = useState<Tag[]>([])
  const [filteredTags, setFilteredTags] = useState<Tag[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentTag, setCurrentTag] = useState<Tag | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    fetchTags()
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredTags(tags)
    } else {
      const lowercaseQuery = searchQuery.toLowerCase()
      const filtered = tags.filter((tag) => tag.name.toLowerCase().includes(lowercaseQuery))
      setFilteredTags(filtered)
    }
  }, [searchQuery, tags])

  const fetchTags = async () => {
    setIsLoading(true)
    try {
      const data = await getTags()
      setTags(data)
      setFilteredTags(data)
    } catch (error) {
      console.error("Error fetching tags:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("fetchError"),
      })
    } finally {
      setIsLoading(false)
    }
  }

  const columns = [{ key: "name", title: t("tags.name")} ]

  const handleAdd = () => {
    setCurrentTag(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (tag: any) => {
    setCurrentTag(tag)
    setIsDialogOpen(true)
  }

  const handleDelete = async (tag: any) => {
    try {
      await deleteTag(tag.id)
      setTags(tags.filter((t) => t.id !== tag.id))
      toast({
        title: t("common.success"),
        description: `${tag.name} ${t("common.deleted").toLowerCase()}`,
      })
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: error?.message || t("deleteError"),
      })
    }
  }

  const handleSave = async (tag: any) => {
    try {
      if (tag.id) {
        await updateTag(tag.id, tag)
        setTags(tags.map((t) => (t.id === tag.id ? tag : t)))
        toast({
          title: t("common.success"),
          description: `${tag.name} ${t("common.updated").toLowerCase()}`,
        })
      } else {
        const newTag = await createTag(tag)
        setTags([...tags, newTag])
        toast({
          title: t("common.success"),
          description: `${tag.name} ${t("common.created").toLowerCase()}`,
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
        <CardTitle>{t("tags.management")}</CardTitle>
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
            <Button variant="outline" size="icon" onClick={fetchTags} disabled={isLoading} title={t("common.refresh")}>
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            {t("tags.add")}
          </Button>
        </div>

        <div className="rounded-md border">
          <DataTable
            data={filteredTags}
            columns={columns}
            onEdit={handleEdit}
            onDelete={handleDelete}
            isLoading={isLoading}
          />
        </div>
      </CardContent>

      <TagDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} tag={currentTag} onSave={handleSave} />
    </Card>
  )
}
