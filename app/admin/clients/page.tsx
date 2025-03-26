"use client"

import { useState, useMemo, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ArrowUpDown, Plus } from "lucide-react"
import { useClientStore, type Client } from "@/store/clientStore"
import { useEnterpriseStore } from "@/store/enterpriseStore"
import { useLanguage } from "@/contexts/LanguageContext"
import { useRouter } from "next/navigation"
import { SearchInput } from "@/components/ui/inputs/search-input"
import { DataTable } from "@/components/ui/data-display/data-table"
import { ActionButtons } from "@/components/ui/actions/action-buttons"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { Badge } from "@/components/ui/badge"
import { AuthCheck } from "@/components/auth/guards/auth-check"
import { toast } from "react-hot-toast"

type SortCriterion = "name" | "email" | "enterprise" | "role"

export default function ClientsPage() {
  const router = useRouter()
  const { clients } = useClientStore()
  const { enterprises } = useEnterpriseStore()
  const [searchTerm, setSearchTerm] = useState("")
  const [sortCriterion, setSortCriterion] = useState<SortCriterion>("name")
  const [sortDirection, setSortDirection] = useState<"ascending" | "descending">("ascending")
  const { t, language } = useLanguage()
  const [isClientLoaded, setIsClientLoaded] = useState(false)

  useEffect(() => {
    setIsClientLoaded(true)
  }, [])

  const handleViewDetails = (client: Client) => {
    router.push(`/admin/clients/${client.id}`)
  }

  const handleEdit = (client: Client) => {
    router.push(`/admin/clients/${client.id}/edit`)
  }

  const handleDelete = (clientId: string) => {
    // Utiliser directement la fonction deleteClient du store
    if (
      confirm(
        language === "en"
          ? "Are you sure you want to delete this client?"
          : "Êtes-vous sûr de vouloir supprimer ce client ?",
      )
    ) {
      useClientStore.getState().deleteClient(clientId)
      toast.success(language === "en" ? "Client deleted successfully" : "Client supprimé avec succès", {
        position: "top-center",
      })
    }
  }

  const handleSort = (criterion: SortCriterion) => {
    if (criterion === sortCriterion) {
      setSortDirection(sortDirection === "ascending" ? "descending" : "ascending")
    } else {
      setSortCriterion(criterion)
      setSortDirection("ascending")
    }
  }

  // Get enterprise name for a client
  const getEnterpriseName = (enterpriseId: string) => {
    const enterprise = enterprises.find((e) => e.id === enterpriseId)
    return enterprise ? enterprise.name : "Unknown Enterprise"
  }

  // Get role label
  const getRoleLabel = (role: string) => {
    switch (role) {
      case "administrator":
        return language === "en" ? "Administrator" : "Administrateur"
      case "webinar_organizer":
        return language === "en" ? "Webinar Organizer" : "Organisateur de Webinaire"
      case "speaker":
        return language === "en" ? "Speaker" : "Intervenant"
      case "moderator":
        return language === "en" ? "Moderator" : "Modérateur"
      default:
        return role
    }
  }

  // Get role badge variant
  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "administrator":
        return "default"
      case "webinar_organizer":
        return "secondary"
      case "speaker":
        return "outline"
      case "moderator":
        return "destructive"
      default:
        return "default"
    }
  }

  const sortedClients = useMemo(() => {
    return [...clients].sort((a, b) => {
      let compareA, compareB
      switch (sortCriterion) {
        case "name":
          compareA = `${a.firstName} ${a.lastName}`.toLowerCase()
          compareB = `${b.firstName} ${b.lastName}`.toLowerCase()
          break
        case "email":
          compareA = a.email.toLowerCase()
          compareB = b.email.toLowerCase()
          break
        case "enterprise":
          compareA = getEnterpriseName(a.enterpriseId).toLowerCase()
          compareB = getEnterpriseName(b.enterpriseId).toLowerCase()
          break
        case "role":
          compareA = a.role
          compareB = b.role
          break
        default:
          return 0
      }
      if (compareA < compareB) return sortDirection === "ascending" ? -1 : 1
      if (compareA > compareB) return sortDirection === "ascending" ? 1 : -1
      return 0
    })
  }, [clients, sortCriterion, sortDirection])

  const filteredClients = useMemo(() => {
    return sortedClients.filter(
      (client) =>
        client.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        client.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        getEnterpriseName(client.enterpriseId).toLowerCase().includes(searchTerm.toLowerCase()) ||
        getRoleLabel(client.role).toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [sortedClients, searchTerm])

  // Define table columns
  const columns = [
    {
      key: "name",
      header: t("client.name"),
      cell: (client: Client) => `${client.firstName} ${client.lastName}`,
    },
    {
      key: "email",
      header: t("client.email"),
      cell: (client: Client) => client.email,
    },
    {
      key: "enterprise",
      header: t("client.enterprise"),
      cell: (client: Client) => getEnterpriseName(client.enterpriseId),
    },
    {
      key: "role",
      header: t("client.role"),
      cell: (client: Client) => <Badge variant={getRoleBadgeVariant(client.role)}>{getRoleLabel(client.role)}</Badge>,
    },
    {
      key: "actions",
      header: t("client.actions"),
      cell: (client: Client) => (
        <ActionButtons
          onView={() => handleViewDetails(client)}
          onEdit={() => handleEdit(client)}
          onDelete={() => handleDelete(client.id)}
        />
      ),
    },
  ]

  if (!isClientLoaded) {
    return (
      <div className="container mx-auto py-10 px-4 md:px-6 flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner size={8} text={language === "en" ? "Loading clients..." : "Chargement des clients..."} />
      </div>
    )
  }

  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <AuthCheck />
      <h1 className="text-3xl font-bold text-center mb-8 text-primary">
        {language === "en" ? "Member Client Management" : "Gestion des Membres Clients"}
      </h1>

      <Card className="w-full border-accent">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-bold">{t("client.management")}</CardTitle>
            <Button onClick={() => router.push("/admin/add-client")} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              {t("client.addClient")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-4 mt-4">
            <div className="flex items-center space-x-4">
              <SearchInput
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder={t("client.search")}
                className="w-64"
              />
              <Select value={sortCriterion} onValueChange={(value) => handleSort(value as SortCriterion)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder={t("client.sortBy")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="name">{t("client.name")}</SelectItem>
                  <SelectItem value="email">{t("client.email")}</SelectItem>
                  <SelectItem value="enterprise">{t("client.enterprise")}</SelectItem>
                  <SelectItem value="role">{t("client.role")}</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSortDirection(sortDirection === "ascending" ? "descending" : "ascending")}
              >
                <ArrowUpDown className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <DataTable
            data={filteredClients}
            columns={columns}
            keyExtractor={(client) => client.id}
            emptyMessage={t("client.noClients")}
          />
        </CardContent>
      </Card>
    </main>
  )
}

