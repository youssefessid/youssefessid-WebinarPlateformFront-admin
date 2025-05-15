"use client"

import { useState, useEffect } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { DataTable } from "@/components/ui/data-table"
import { AdministratorDialog } from "@/components/administrators/administrator-dialog"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { type User, Role } from "@/types/user"
import { getUsersByRole, createAdminUser, updateUser, deleteUser } from "@/services/user-service"
import { RefreshCw, Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function PlatformAdministratorsTable() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const router = useRouter()
  const [administrators, setAdministrators] = useState<User[]>([])
  const [filteredAdministrators, setFilteredAdministrators] = useState<User[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentAdmin, setCurrentAdmin] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    fetchAdmins()
  }, [])

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredAdministrators(administrators)
    } else {
      const lowercaseQuery = searchQuery.toLowerCase()
      const filtered = administrators.filter(
        (admin) =>
          `${admin.firstName} ${admin.lastName}`.toLowerCase().includes(lowercaseQuery) ||
          admin.email.toLowerCase().includes(lowercaseQuery),
      )
      setFilteredAdministrators(filtered)
    }
  }, [searchQuery, administrators])

  const fetchAdmins = async () => {
    setIsLoading(true)
    try {
      const data = await getUsersByRole(Role.ADMIN)
      setAdministrators(data)
      setFilteredAdministrators(data)
    } catch (error) {
      console.error("Error fetching administrators:", error)
      toast({
        variant: "destructive",
        title: t("Error"),
        description: t("fetchError"),
      })
    } finally {
      setIsLoading(false)
    }
  }

  const columns = [
    {
      key: "name",
      title: t("common.name"),
      render: (admin: User) => `${admin.firstName} ${admin.lastName}`,
    },
    { key: "email", title: t("auth.email") },
    { key: "role", title: t("admins.role") },
  ]

  const handleAdd = () => {
    setCurrentAdmin(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (admin: any) => {
    setCurrentAdmin(admin)
    setIsDialogOpen(true)
  }

  const handleDelete = async (admin: any) => {
    try {
      await deleteUser(admin.id)
      setAdministrators(administrators.filter((a) => a.id !== admin.id))
      toast({
        title: t("common.success"),
        description: `${admin.firstName} ${admin.lastName} ${t("common.delete").toLowerCase()}`,
      })
    } catch (error) {
      console.error("Error deleting administrator:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("common.deleteError"),
      })
    }
  }

  const handleSave = async (admin: any) => {
    try {
      if (admin.id) {
        await updateUser(admin.id, admin)
        setAdministrators(administrators.map((a) => (a.id === admin.id ? admin : a)))
        toast({
          title: t("common.success"),
          description: `${admin.firstName} ${admin.lastName} ${t("common.update").toLowerCase()}`,
        })
      } else {

        await createAdminUser(admin)
        const newAdmin = {
          ...admin,
          id: String(administrators.length + 1),
        }
        setAdministrators([...administrators, newAdmin])
        toast({
          title: t("common.success"),
          description: `${admin.firstName} ${admin.lastName} ${t("common.create").toLowerCase()}`,
        })
      }
      setIsDialogOpen(false)
      fetchAdmins()
    } catch (error) {
      console.error("Error saving administrator:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("common.saveError"),
      })
    }
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>{t("platformAdmins.management")}</CardTitle>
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
              onClick={fetchAdmins}
              disabled={isLoading}
              title={t("common.refresh")}
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            {t("platformAdmins.add")}
          </Button>
        </div>

        <div className="rounded-md border">
          <DataTable
            data={filteredAdministrators}
            columns={columns}
            onEdit={handleEdit}
            onDelete={handleDelete}
            isLoading={isLoading}
          />
        </div>
      </CardContent>

      <AdministratorDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        administrator={currentAdmin}
        onSave={handleSave}
        clients={[]}
        isClientAdmin={false}
      />
    </Card>
  )
}
