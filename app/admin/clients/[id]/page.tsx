"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useClientStore, type Client } from "@/store/clientStore"
import { useEnterpriseStore } from "@/store/enterpriseStore"
import { useLanguage } from "@/contexts/LanguageContext"
import { AuthCheck } from "@/components/auth/guards/auth-check"
import { ArrowLeft, Mail, Phone, Building, UserCircle } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { toast } from "sonner"
import { LoadingSpinner } from "@/components/ui/loading-spinner"

export default function ClientDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { t, language } = useLanguage()
  const { clients } = useClientStore()
  const { enterprises } = useEnterpriseStore()
  const [client, setClient] = useState<Client | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (params.id) {
      const clientId = Array.isArray(params.id) ? params.id[0] : params.id
      const foundClient = clients.find((c) => c.id === clientId)

      if (foundClient) {
        setClient(foundClient)
      } else {
        toast.error(language === "en" ? "Client not found" : "Client non trouvé")
        router.push("/admin")
      }

      setIsLoading(false)
    }
  }, [params.id, clients, router, language])

  // Fonction pour obtenir le nom de l'entreprise
  const getEnterpriseName = (enterpriseId: string) => {
    const enterprise = enterprises.find((e) => e.id === enterpriseId)
    return enterprise ? enterprise.name : "Unknown Enterprise"
  }

  // Fonction pour obtenir les initiales
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
  }

  // Fonction pour obtenir le libellé du rôle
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

  // Fonction pour obtenir la couleur du badge du rôle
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

  if (isLoading) {
    return (
      <div className="container mx-auto py-10 px-4 md:px-6 flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner
          size={8}
          text={language === "en" ? "Loading client data..." : "Chargement des données du client..."}
        />
      </div>
    )
  }

  if (!client) {
    return (
      <div className="container mx-auto py-10 px-4 md:px-6">
        <Card>
          <CardContent className="pt-6 text-center">
            <p>{language === "en" ? "Client not found" : "Client non trouvé"}</p>
            <Button onClick={() => router.push("/admin")} className="mt-4">
              {language === "en" ? "Back to Admin" : "Retour à l'administration"}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <AuthCheck />

      <div className="mb-6 flex items-center justify-between">
        <Button variant="outline" onClick={() => router.push("/admin")} className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" />
          {language === "en" ? "Back to Admin" : "Retour à l'administration"}
        </Button>

        <Button onClick={() => router.push(`/admin/clients/${client.id}/edit`)}>
          {language === "en" ? "Edit Client" : "Modifier le client"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profil du client */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>{language === "en" ? "Client Profile" : "Profil du Client"}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-4">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="text-xl bg-primary text-primary-foreground">
                {getInitials(client.firstName, client.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="text-center">
              <h3 className="text-xl font-bold">
                {client.firstName} {client.lastName}
              </h3>
              <p className="text-muted-foreground">{client.jobTitle}</p>
            </div>
            <Badge variant={getRoleBadgeVariant(client.role)}>{getRoleLabel(client.role)}</Badge>
            <div className="w-full space-y-2">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{client.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{client.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Building className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{getEnterpriseName(client.enterpriseId)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Informations détaillées */}
        <div className="md:col-span-2">
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
              <TabsTrigger value="activity">{t("tabs.activity")}</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4 pt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <UserCircle className="h-5 w-5 mr-2" />
                    {language === "en" ? "Personal Information" : "Informations Personnelles"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">{language === "en" ? "First Name" : "Prénom"}</p>
                      <p className="font-medium">{client.firstName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">{language === "en" ? "Last Name" : "Nom"}</p>
                      <p className="font-medium">{client.lastName}</p>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <p className="text-sm text-muted-foreground">{language === "en" ? "Email" : "Email"}</p>
                    <p className="font-medium">{client.email}</p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">{language === "en" ? "Phone" : "Téléphone"}</p>
                    <p className="font-medium">{client.phone}</p>
                  </div>

                  <Separator />

                  <div>
                    <p className="text-sm text-muted-foreground">{language === "en" ? "Enterprise" : "Entreprise"}</p>
                    <p className="font-medium">{getEnterpriseName(client.enterpriseId)}</p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">
                      {language === "en" ? "Job Title" : "Titre du Poste"}
                    </p>
                    <p className="font-medium">{client.jobTitle}</p>
                  </div>

                  <div>
                    <p className="text-sm text-muted-foreground">{language === "en" ? "Role" : "Rôle"}</p>
                    <Badge variant={getRoleBadgeVariant(client.role)} className="mt-1">
                      {getRoleLabel(client.role)}
                    </Badge>
                  </div>

                  <Separator />

                  <div>
                    <p className="text-sm text-muted-foreground">{language === "en" ? "Created At" : "Créé le"}</p>
                    <p className="font-medium">
                      {new Date(client.createdAt).toLocaleDateString(language === "en" ? "en-US" : "fr-FR", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="activity" className="space-y-4 pt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    {language === "en" ? "Recent Activity" : "Activité Récente"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    {language === "en" ? "No recent activity to display" : "Aucune activité récente à afficher"}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </main>
  )
}

