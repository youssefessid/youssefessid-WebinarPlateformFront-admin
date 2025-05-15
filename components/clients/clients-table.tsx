"use client"

import { useState, useEffect } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { useRouter } from "next/navigation"
import { DataTable } from "@/components/ui/data-table"
import { ClientDialog } from "@/components/clients/client-dialog"
import { useToast } from "@/hooks/use-toast"
import { getClients, deleteClient } from "@/services/client-service"
import type { Client } from "@/types/client"
import { RefreshCw, Plus, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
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

export function ClientsTable() {
  const { t } = useLanguage()
  const router = useRouter()
  const { toast } = useToast()
  const [clients, setClients] = useState<Client[]>([])
  const [filteredClients, setFilteredClients] = useState<Client[]>([])
  const [searchQuery, setSearchQuery] = useState("")
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)


  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState<Client | null>(null)

  useEffect(() => {
    fetchClients()
  }, [])


  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredClients(clients)
    } else {
      const lowercaseQuery = searchQuery.toLowerCase()
      const filtered = clients.filter(
        (client) =>
          client.name.toLowerCase().includes(lowercaseQuery) ||
          client.industry.toLowerCase().includes(lowercaseQuery) ||
          client.description?.toLowerCase().includes(lowercaseQuery),
      )
      setFilteredClients(filtered)
    }
  }, [searchQuery, clients])

  const fetchClients = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await getClients()
      setClients(data)
      setFilteredClients(data)
    } catch (err) {
      console.error("Failed to fetch clients:", err)
      setError("Failed to load clients. Please try again later.")
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to load clients. Please try again later.",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddClient = () => {
    setSelectedClient(null)
    setIsAddDialogOpen(true)
  }

  const handleEditClient = (client: Client) => {
    setSelectedClient(client)
    setIsEditDialogOpen(true)
  }

  const handleViewClient = (client: Client) => {
    router.push(`/admin/clients/${client.id}`)
  }

  const handleDeletePrompt = (client: Client) => {
    setSelectedClient(client)
    setIsDeleteDialogOpen(true)
  }

  const handleDeleteConfirm = async () => {
    if (!selectedClient) return

    try {
      await deleteClient(selectedClient.id.toString())
      setClients(clients.filter((c) => c.id !== selectedClient.id))
      setFilteredClients(filteredClients.filter((c) => c.id !== selectedClient.id))
      toast({
        title: t("clients.delete"),
        description: t("clients.deleteSuccess"),
      })
    } catch (err) {
      console.error("Failed to delete client:", err)
      toast({
        variant: "destructive",
        title: "common.error",
        description: t("clients.deleteError"),
      })
    } finally {
      setIsDeleteDialogOpen(false)
      setSelectedClient(null)
    }
  }

  const handleClientSaved = (updatedClient: Client) => {
    if (updatedClient.id) {
      setClients(clients.map((c) => (c.id === updatedClient.id ? updatedClient : c)))
      setFilteredClients(filteredClients.map((c) => (c.id === updatedClient.id ? updatedClient : c)))
    } else {
      setClients([...clients, updatedClient])
      setFilteredClients([...filteredClients, updatedClient])
    }

    setIsAddDialogOpen(false)
    setIsEditDialogOpen(false)
    toast
    ({
      title: updatedClient.id ? t("clients.updateSuccess") : t("clients.clientAdded"),
       description: `${updatedClient.name} has been ${updatedClient.id ? "updated" : "created"} successfully.`,
    })
  }

  const columns = [
    { key: "name", title: t("clients.name") },
    { key: "industry", title: t("clients.industry") },
    {
      key: "websiteUrl",
      title: t("clients.website"),
      render: (client: Client) =>
        client.websiteUrl ? (
          <a
            href={client.websiteUrl.startsWith("http") ? client.websiteUrl : `https://${client.websiteUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            {client.websiteUrl}
          </a>
        ) : (
          <span className="text-muted-foreground">N/A</span>
        ),
    },
  ]

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle>{t("clients.management")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-4">
            <Skeleton className="h-10 w-64" />
            <Skeleton className="h-10 w-32" />
          </div>
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full" />
            ))}
          </div>
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-10">
          <p className="text-red-500 mb-4">{error}</p>
          <Button onClick={fetchClients}>Try Again</Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle>{t("clients.management")}</CardTitle>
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
            <Button variant="outline" size="icon" onClick={fetchClients} disabled={isLoading} title="Refresh clients">
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          </div>
          <Button onClick={handleAddClient}>
            <Plus className="h-4 w-4 mr-2" />
            {t("clients.add")}
          </Button>
        </div>

        {filteredClients.length === 0 ? (
          <div className="text-center py-10">
            <p className="text-muted-foreground">
              {searchQuery ? "No clients match your search" : "No clients found. Add your first client!"}
            </p>
          </div>
        ) : (
          <DataTable
            data={filteredClients}
            columns={columns}
            onEdit={handleEditClient}
            onDelete={handleDeletePrompt}
            onView={handleViewClient}
            isLoading={isLoading}
          />
        )}
      </CardContent>

      {}
      <ClientDialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} client={null} onSave={handleClientSaved} />

      {}
      <ClientDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        client={selectedClient}
        onSave={handleClientSaved}
      />

      {}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("clients.deleteConfirmTitle")} </AlertDialogTitle>
            <AlertDialogDescription>
              {t("clients.deleteConfirmDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm} className="bg-red-600 hover:bg-red-700">
             {t("clients.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  )
}
