"use client"

import { useState, useEffect } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { DataTable } from "@/components/ui/data-table"
import { AdministratorDialog } from "@/components/administrators/administrator-dialog"
import { useToast } from "@/hooks/use-toast"
import { useRouter } from "next/navigation"
import { type User, Role } from "@/types/user"
import type { Client } from "@/types/client"
import { getUsersByRole, createClientUser, updateUser, deleteUser } from "@/services/user-service"
import { getClients } from "@/services/client-service"
import { RefreshCw, Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function AdministratorsTable() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const [administrators, setAdministrators] = useState<User[]>([])
  const [filteredAdministrators, setFilteredAdministrators] = useState<User[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentAdmin, setCurrentAdmin] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const router = useRouter()

  useEffect(() => {
    fetchData()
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

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [adminsData, clientsData] = await Promise.all([getUsersByRole(Role.Client), getClients()])
      console.log("Clients fetched:", clientsData)
      setAdministrators(adminsData)
      setFilteredAdministrators(adminsData)
      setClients(clientsData)
    } catch (error) {
      console.error("Error fetching data:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("common.fetchError"),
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
    {
      key: "clientId",
      title: t("admins.client"),
      render: (admin: User) => {
        const client = clients.find((c) => c.id === admin.clientId)
        return client ? client.name : ""
      },
    },
  ]

  const handleAdd = () => {
    setCurrentAdmin(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (admin: User) => {
    setCurrentAdmin(admin)
    setIsDialogOpen(true)
  }

  const handleDelete = async (admin: User) => {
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

  const handleSave = async (admin: User) => {
    try {
      const userData = {
        email: admin.email,
        firstName: admin.firstName,
        lastName: admin.lastName,
        password: admin.password || undefined,
        role: admin.role || "Client",
        clientId: admin.clientId ? Number(admin.clientId) : undefined,
      }

      if (admin.id) {
        await updateUser(admin.id, userData)
        setAdministrators(administrators.map((a) => (a.id === admin.id ? { ...a, ...userData } : a)))
        toast({
          title: t("common.success"),
          description: `${admin.firstName} ${admin.lastName} ${t("common.update").toLowerCase()}`,
        })
      } else {
        const newUser = await createClientUser(userData)
        setAdministrators([...administrators, newUser])
        toast({
          title: t("common.success"),
          description: `${admin.firstName} ${admin.lastName} ${t("common.create").toLowerCase()}`,
        })
      }
      setIsDialogOpen(false)
      fetchData()
    } catch (error: any) {
      console.error("Error saving administrator:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: error.message || t("common.saveError"),
      })
    }
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>{t("admins.management")}</CardTitle>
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
            {t("admins.add")}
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
        clients={clients}
        isClientAdmin={true}
      />
    </Card>
  )
}
