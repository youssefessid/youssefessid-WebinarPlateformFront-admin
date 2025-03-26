"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useEnterpriseStore, type Enterprise } from "@/store/enterpriseStore"
import { useLanguage } from "@/contexts/LanguageContext"
import { AuthCheck } from "@/components/auth/guards/auth-check"
import { ArrowLeft, Mail, Phone, MapPin, Info, Users, Package } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useClientStore } from "@/store/clientStore"
import { PlanBadge } from "@/components/ui/data-display/plan-badge"
import { useData } from "@/contexts/DataContext"
import { toast } from "sonner"
import { LoadingSpinner } from "@/components/ui/loading-spinner"

export default function EnterpriseDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { t, language } = useLanguage()
  const { enterprises } = useEnterpriseStore()
  const { clients } = useClientStore()
  const { countries, industries, companySizes, isLoading: isDataLoading } = useData()
  const [enterprise, setEnterprise] = useState<Enterprise | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")

  useEffect(() => {
    if (params.id) {
      const enterpriseId = Array.isArray(params.id) ? params.id[0] : params.id
      const foundEnterprise = enterprises.find((e) => e.id === enterpriseId)

      if (foundEnterprise) {
        setEnterprise(foundEnterprise)
      } else {
        toast.error(language === "en" ? "Enterprise not found" : "Entreprise non trouvée")
        router.push("/admin")
      }

      setIsLoading(false)
    }
  }, [params.id, enterprises, router, language])

  // Get enterprise clients
  const enterpriseClients = clients.filter((client) => client?.enterpriseId === enterprise?.id)

  // Utility functions
  const getIndustryLabel = (value: string) => {
    const industry = industries.find((i) => i.value === value)
    return industry ? industry.label : value
  }

  const getCompanySizeLabel = (value: string) => {
    const size = companySizes.find((s) => s.value === value)
    return size ? size.label : value
  }

  const getCountryInfo = (code: string) => {
    const country = countries.find((c) => c.code === code)
    return country
      ? {
          name: country.name,
          flag: country.flag || "🌍",
        }
      : { name: code, flag: "🌍" }
  }

  // Format date
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString(language === "en" ? "en-US" : "fr-FR")
  }

  if (isLoading) {
    return (
      <div className="container mx-auto py-10 px-4 md:px-6 flex items-center justify-center min-h-[60vh]">
        <LoadingSpinner
          size={8}
          text={language === "en" ? "Loading enterprise data..." : "Chargement des données de l'entreprise..."}
        />
      </div>
    )
  }

  if (!enterprise) {
    return (
      <div className="container mx-auto py-10 px-4 md:px-6">
        <Card>
          <CardContent className="pt-6 text-center">
            <p>{language === "en" ? "Enterprise not found" : "Entreprise non trouvée"}</p>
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

        <Button onClick={() => router.push(`/admin/enterprises/${enterprise.id}/edit`)}>
          {language === "en" ? "Edit Enterprise" : "Modifier l'entreprise"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Enterprise Profile */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>{language === "en" ? "Enterprise Profile" : "Profil de l'Entreprise"}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col space-y-4">
            <div className="text-center">
              <h3 className="text-xl font-bold">{enterprise.name}</h3>
              <p className="text-muted-foreground">{getIndustryLabel(enterprise.industry)}</p>
            </div>
            <div className="flex items-center justify-center gap-2">
              <Badge variant="outline" className="text-sm">
                {isDataLoading
                  ? "..."
                  : `${getCountryInfo(enterprise.country).flag} ${getCountryInfo(enterprise.country).name}`}
              </Badge>
            </div>
            <div className="w-full space-y-2">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{enterprise.contactEmail}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{enterprise.contactPhone}</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{enterprise.address}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {enterprise.plans.map((plan) => (
                <PlanBadge key={plan} planId={plan} />
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <div className="md:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
              <TabsTrigger value="clients">{t("tabs.clients")}</TabsTrigger>
              <TabsTrigger value="subscription">{t("tabs.subscription")}</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4 pt-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <Info className="h-4 w-4 mr-2" />
                    {t("enterprise.details")}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <dl className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">{language === "en" ? "Name:" : "Nom:"}</dt>
                      <dd className="font-medium">{enterprise.name}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">{language === "en" ? "Industry:" : "Secteur:"}</dt>
                      <dd className="font-medium">
                        {isDataLoading
                          ? language === "en"
                            ? "Loading..."
                            : "Chargement..."
                          : getIndustryLabel(enterprise.industry)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">{language === "en" ? "Size:" : "Taille:"}</dt>
                      <dd className="font-medium">
                        {isDataLoading
                          ? language === "en"
                            ? "Loading..."
                            : "Chargement..."
                          : getCompanySizeLabel(enterprise.size)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-muted-foreground">{language === "en" ? "Created:" : "Créé le:"}</dt>
                      <dd className="font-medium">{formatDate(enterprise.createdAt)}</dd>
                    </div>
                  </dl>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <Users className="h-4 w-4 mr-2" />
                    {language === "en" ? "Member Clients" : "Membres Clients"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center mb-4">
                    <p className="text-sm">
                      {language === "en" ? "Total member clients:" : "Total des membres clients:"}{" "}
                      {enterpriseClients.length}
                    </p>
                    <Button size="sm" onClick={() => router.push(`/admin/add-client?enterpriseId=${enterprise.id}`)}>
                      {language === "en" ? "Add Member Client" : "Ajouter un membre client"}
                    </Button>
                  </div>
                  {enterpriseClients.length > 0 ? (
                    <div className="space-y-2">
                      {enterpriseClients.slice(0, 3).map((client) => (
                        <div key={client.id} className="p-2 border rounded-md">
                          <p className="font-medium">
                            {client.firstName} {client.lastName}
                          </p>
                          <p className="text-sm text-muted-foreground">{client.jobTitle}</p>
                        </div>
                      ))}
                      {enterpriseClients.length > 3 && (
                        <Button variant="link" onClick={() => setActiveTab("clients")}>
                          {language === "en" ? "View all clients" : "Voir tous les clients"}
                        </Button>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      {language === "en" ? "No member clients registered" : "Aucun membre client enregistré"}
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="clients" className="space-y-4 pt-4">
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <CardTitle className="text-lg flex items-center">
                      <Users className="h-5 w-5 mr-2" />
                      {language === "en" ? "Enterprise Member Clients" : "Membres Clients de l'Entreprise"}
                    </CardTitle>
                    <Button size="sm" onClick={() => router.push(`/admin/add-client?enterpriseId=${enterprise.id}`)}>
                      {language === "en" ? "Add Member Client" : "Ajouter un membre client"}
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {enterpriseClients.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{language === "en" ? "Name" : "Nom"}</TableHead>
                          <TableHead>{language === "en" ? "Email" : "Email"}</TableHead>
                          <TableHead>{language === "en" ? "Position" : "Poste"}</TableHead>
                          <TableHead>{language === "en" ? "Role" : "Rôle"}</TableHead>
                          <TableHead>{language === "en" ? "Actions" : "Actions"}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {enterpriseClients.map((client) => (
                          <TableRow key={client.id}>
                            <TableCell className="font-medium">
                              {client.firstName} {client.lastName}
                            </TableCell>
                            <TableCell>{client.email}</TableCell>
                            <TableCell>{client.jobTitle}</TableCell>
                            <TableCell>
                              <Badge
                                variant={
                                  client.role === "administrator"
                                    ? "default"
                                    : client.role === "webinar_organizer"
                                      ? "secondary"
                                      : client.role === "speaker"
                                        ? "outline"
                                        : "destructive"
                                }
                              >
                                {client.role === "administrator"
                                  ? language === "en"
                                    ? "Administrator"
                                    : "Administrateur"
                                  : client.role === "webinar_organizer"
                                    ? language === "en"
                                      ? "Webinar Organizer"
                                      : "Organisateur"
                                    : client.role === "speaker"
                                      ? language === "en"
                                        ? "Speaker"
                                        : "Intervenant"
                                      : language === "en"
                                        ? "Moderator"
                                        : "Modérateur"}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => router.push(`/admin/clients/${client.id}`)}
                                  className="h-8 px-2 text-xs"
                                >
                                  {language === "en" ? "View" : "Voir"}
                                </Button>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    if (
                                      confirm(
                                        language === "en"
                                          ? "Are you sure you want to delete this client?"
                                          : "Êtes-vous sûr de vouloir supprimer ce client ?",
                                      )
                                    ) {
                                      useClientStore.getState().deleteClient(client.id)
                                      toast.success(
                                        language === "en"
                                          ? "Client deleted successfully"
                                          : "Client supprimé avec succès",
                                        { position: "top-center" },
                                      )
                                    }
                                  }}
                                  className="h-8 px-2 text-xs"
                                >
                                  {language === "en" ? "Delete" : "Supprimer"}
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground mb-4">
                        {language === "en"
                          ? "No member clients registered for this enterprise"
                          : "Aucun membre client enregistré pour cette entreprise"}
                      </p>
                      <Button onClick={() => router.push(`/admin/add-client?enterpriseId=${enterprise.id}`)}>
                        {language === "en" ? "Add First Member Client" : "Ajouter le premier membre client"}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="subscription" className="space-y-4 pt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">
                    {language === "en" ? "Subscription Details" : "Détails de l'Abonnement"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <h4 className="font-semibold mb-3">{language === "en" ? "Active Plans" : "Plans Actifs"}</h4>
                    {enterprise.plans.length > 0 ? (
                      <div className="space-y-4">
                        {enterprise.plans.map((planId) => {
                          const planColors = {
                            basic: "#3b82f6",
                            premium: "#8b5cf6",
                            enterprise: "#10b981",
                          }

                          const planColor = planColors[planId as keyof typeof planColors] || "#3b82f6"

                          return (
                            <Card
                              key={planId}
                              className="p-4 border-l-4"
                              style={{
                                borderLeftColor: planColor,
                              }}
                            >
                              <div className="flex justify-between items-center">
                                <div>
                                  <h5 className="font-bold">
                                    <PlanBadge planId={planId} />
                                  </h5>
                                  <p className="text-sm text-muted-foreground">
                                    {language === "en" ? "Active since: " : "Actif depuis: "}
                                    12 Jan 2023
                                  </p>
                                </div>
                                <Badge>{language === "en" ? "Active" : "Actif"}</Badge>
                              </div>
                              <Separator className="my-3" />
                              <div className="grid grid-cols-3 gap-4 text-sm">
                                <div>
                                  <p className="text-muted-foreground">
                                    {language === "en" ? "Next payment" : "Prochain paiement"}
                                  </p>
                                  <p className="font-medium">12 Jan 2024</p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">{language === "en" ? "Amount" : "Montant"}</p>
                                  <p className="font-medium">
                                    {planId === "basic" ? "29€" : planId === "premium" ? "99€" : "299€"} /
                                    {language === "en" ? " month" : " mois"}
                                  </p>
                                </div>
                                <div>
                                  <p className="text-muted-foreground">{language === "en" ? "Status" : "Statut"}</p>
                                  <p className="font-medium">{language === "en" ? "Active" : "Actif"}</p>
                                </div>
                              </div>
                            </Card>
                          )
                        })}
                      </div>
                    ) : (
                      <div className="p-6 text-center bg-muted rounded-lg">
                        <Package className="h-10 w-10 mx-auto mb-3 text-muted-foreground" />
                        <h5 className="font-medium mb-1">
                          {language === "en" ? "No active plans" : "Aucun plan actif"}
                        </h5>
                        <p className="text-sm text-muted-foreground">
                          {language === "en"
                            ? "This enterprise has not subscribed to any plan yet."
                            : "Cette entreprise n'a pas encore souscrit à un plan."}
                        </p>
                      </div>
                    )}
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-semibold mb-3">
                      {language === "en" ? "Payment History" : "Historique des Paiements"}
                    </h4>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>{language === "en" ? "Date" : "Date"}</TableHead>
                          <TableHead>{language === "en" ? "Plan" : "Plan"}</TableHead>
                          <TableHead>{language === "en" ? "Amount" : "Montant"}</TableHead>
                          <TableHead>{language === "en" ? "Status" : "Statut"}</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {enterprise.plans.map((planId, index) => {
                          const amount = planId === "basic" ? "29€" : planId === "premium" ? "99€" : "299€"
                          const date = new Date()
                          date.setMonth(date.getMonth() - index)

                          return (
                            <TableRow key={`${planId}-${index}`}>
                              <TableCell>{date.toLocaleDateString(language === "en" ? "en-US" : "fr-FR")}</TableCell>
                              <TableCell>
                                <PlanBadge planId={planId} size="sm" />
                              </TableCell>
                              <TableCell>{amount}</TableCell>
                              <TableCell>
                                <Badge
                                  variant="outline"
                                  className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
                                >
                                  {language === "en" ? "Paid" : "Payé"}
                                </Badge>
                              </TableCell>
                            </TableRow>
                          )
                        })}
                      </TableBody>
                    </Table>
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

