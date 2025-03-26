"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Separator } from "@/components/ui/separator"
import { Mail, Phone, Building, Package, Info, BarChart } from "lucide-react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { UserIcon } from "lucide-react"
import { useData } from "@/contexts/DataContext"
import { useLanguage } from "@/contexts/LanguageContext"

type User = {
  id: string
  firstName: string
  lastName: string
  email: string
  country: string
  phone: string
  companyName: string
  industry: string
  companySize: string
  jobTitle: string
  plans: string[]
}

interface UserDetailViewProps {
  user: User
  activeTab: string
  setActiveTab: (tab: string) => void
}

// Types pour les plans
interface Plan {
  id: string
  label: string
  color: string
}

// Données statiques pour les plans
const plans: Plan[] = [
  { id: "basic", label: "Plan Basique", color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300" },
  {
    id: "premium",
    label: "Plan Premium",
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  },
  {
    id: "enterprise",
    label: "Plan Entreprise",
    color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  },
]

export function UserDetailView({ user, activeTab, setActiveTab }: UserDetailViewProps) {
  const { countries, industries, companySizes, isLoading } = useData()
  const { t, language } = useLanguage()

  // Get localized plan labels
  const getLocalizedPlans = () => {
    return plans.map((plan) => ({
      ...plan,
      label:
        language === "en"
          ? plan.id === "basic"
            ? "Basic Plan"
            : plan.id === "premium"
              ? "Premium Plan"
              : "Enterprise Plan"
          : plan.label,
    }))
  }

  // Fonctions utilitaires
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
  }

  const getIndustryLabel = (value: string) => {
    const industry = industries.find((i) => i.value === value)
    return industry ? industry.label : value
  }

  const getCompanySizeLabel = (value: string) => {
    const size = companySizes.find((s) => s.value === value)
    return size ? size.label : value
  }

  // Update the getCountryInfo function to handle flag display correctly
  const getCountryInfo = (code: string) => {
    const country = countries.find((c) => c.code === code)
    return country ? { name: country.name, flag: country.flag || "🌍" } : { name: code, flag: "🌍" }
  }

  // Vérifier si l'utilisateur existe
  if (!user) {
    return (
      <div className="p-6 text-center">{language === "en" ? "No user selected" : "Aucun utilisateur sélectionné"}</div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profil utilisateur */}
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>{language === "en" ? "User Profile" : "Profil Utilisateur"}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center space-y-4">
            <Avatar className="h-24 w-24">
              <AvatarFallback className="text-xl bg-primary text-primary-foreground">
                {getInitials(user.firstName, user.lastName)}
              </AvatarFallback>
            </Avatar>
            <div className="text-center">
              <h3 className="text-xl font-bold">
                {user.firstName} {user.lastName}
              </h3>
              <p className="text-muted-foreground">{user.jobTitle}</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-sm">
                {isLoading ? "..." : `${getCountryInfo(user.country).flag} ${getCountryInfo(user.country).name}`}
              </Badge>
            </div>
            <div className="w-full space-y-2">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{user.email}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{user.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Building className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm">{user.companyName}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Onglets d'information */}
        <div className="md:col-span-2">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
              <TabsTrigger value="company">{t("tabs.company")}</TabsTrigger>
              <TabsTrigger value="subscription">{t("tabs.subscription")}</TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-4 pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center">
                      <UserIcon className="h-4 w-4 mr-2" />
                      {t("tabs.personal")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <dl className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">{language === "en" ? "Full name:" : "Nom complet:"}</dt>
                        <dd className="font-medium">
                          {user.firstName} {user.lastName}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">{t("auth.email")}:</dt>
                        <dd className="font-medium">{user.email}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">{t("register.phone")}:</dt>
                        <dd className="font-medium">{user.phone}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">{language === "en" ? "Country:" : "Pays:"}</dt>
                        <dd className="font-medium flex items-center gap-1">
                          {isLoading ? (
                            language === "en" ? (
                              "Loading..."
                            ) : (
                              "Chargement..."
                            )
                          ) : (
                            <>
                              <span>{getCountryInfo(user.country).flag}</span>
                              <span>{getCountryInfo(user.country).name}</span>
                            </>
                          )}
                        </dd>
                      </div>
                    </dl>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center">
                      <Building className="h-4 w-4 mr-2" />
                      {t("tabs.professional")}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <dl className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">{language === "en" ? "Company:" : "Entreprise:"}</dt>
                        <dd className="font-medium">{user.companyName}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">{language === "en" ? "Position:" : "Poste:"}</dt>
                        <dd className="font-medium">{user.jobTitle}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">{language === "en" ? "Industry:" : "Secteur:"}</dt>
                        <dd className="font-medium">
                          {isLoading
                            ? language === "en"
                              ? "Loading..."
                              : "Chargement..."
                            : getIndustryLabel(user.industry)}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-muted-foreground">{language === "en" ? "Size:" : "Taille:"}</dt>
                        <dd className="font-medium">
                          {isLoading
                            ? language === "en"
                              ? "Loading..."
                              : "Chargement..."
                            : getCompanySizeLabel(user.companySize)}
                        </dd>
                      </div>
                    </dl>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium flex items-center">
                    <Package className="h-4 w-4 mr-2" />
                    {language === "en" ? "Active Plans" : "Plans Actifs"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {user.plans.length > 0 ? (
                      user.plans.map((planId) => {
                        const localizedPlans = getLocalizedPlans()
                        const planObj = localizedPlans.find((p) => p.id === planId)
                        return planObj ? (
                          <Badge key={planId} variant="secondary" className="px-3 py-1">
                            {planObj.label}
                          </Badge>
                        ) : (
                          <Badge key={planId} variant="secondary">
                            {planId}
                          </Badge>
                        )
                      })
                    ) : (
                      <p className="text-sm text-muted-foreground">
                        {language === "en" ? "No active plans" : "Aucun plan actif"}
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="company" className="space-y-4 pt-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Building className="h-5 w-5 mr-2" />
                    {language === "en" ? "Company Profile" : "Profil de l'Entreprise"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center">
                        <Info className="h-4 w-4 mr-2" />
                        {language === "en" ? "General Information" : "Informations Générales"}
                      </h4>
                      <dl className="space-y-2">
                        <div>
                          <dt className="text-sm text-muted-foreground">{t("register.companyName")}</dt>
                          <dd className="text-base font-medium">{user.companyName}</dd>
                        </div>
                        <div>
                          <dt className="text-sm text-muted-foreground">{t("register.industry")}</dt>
                          <dd className="text-base font-medium">
                            {isLoading
                              ? language === "en"
                                ? "Loading..."
                                : "Chargement..."
                              : getIndustryLabel(user.industry)}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-sm text-muted-foreground">{t("register.companySize")}</dt>
                          <dd className="text-base font-medium">
                            {isLoading
                              ? language === "en"
                                ? "Loading..."
                                : "Chargement..."
                              : getCompanySizeLabel(user.companySize)}
                          </dd>
                        </div>
                      </dl>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center">
                        <UserIcon className="h-4 w-4 mr-2" />
                        {language === "en" ? "Primary Contact" : "Contact Principal"}
                      </h4>
                      <dl className="space-y-2">
                        <div>
                          <dt className="text-sm text-muted-foreground">{language === "en" ? "Name" : "Nom"}</dt>
                          <dd className="text-base font-medium">
                            {user.firstName} {user.lastName}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-sm text-muted-foreground">{t("register.jobTitle")}</dt>
                          <dd className="text-base font-medium">{user.jobTitle}</dd>
                        </div>
                        <div>
                          <dt className="text-sm text-muted-foreground">{t("auth.email")}</dt>
                          <dd className="text-base font-medium">{user.email}</dd>
                        </div>
                      </dl>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <h4 className="font-semibold mb-2 flex items-center">
                      <BarChart className="h-4 w-4 mr-2" />
                      {language === "en" ? "Statistics" : "Statistiques"}
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <Card className="p-4">
                        <div className="text-2xl font-bold">{user.plans.length}</div>
                        <div className="text-sm text-muted-foreground">
                          {language === "en" ? "Active plans" : "Plans actifs"}
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="text-2xl font-bold">12</div>
                        <div className="text-sm text-muted-foreground">
                          {language === "en" ? "Months of activity" : "Mois d'activité"}
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="text-2xl font-bold">3</div>
                        <div className="text-sm text-muted-foreground">
                          {language === "en" ? "Users" : "Utilisateurs"}
                        </div>
                      </Card>
                      <Card className="p-4">
                        <div className="text-2xl font-bold">85%</div>
                        <div className="text-sm text-muted-foreground">
                          {language === "en" ? "Usage rate" : "Taux d'utilisation"}
                        </div>
                      </Card>
                    </div>
                  </div>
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
                    {user.plans.length > 0 ? (
                      <div className="space-y-4">
                        {user.plans.map((planId) => {
                          const localizedPlans = getLocalizedPlans()
                          const planObj = localizedPlans.find((p) => p.id === planId)
                          if (!planObj) return null

                          return (
                            <Card
                              key={planId}
                              className="p-4 border-l-4"
                              style={{
                                borderLeftColor: planObj.color.includes("blue")
                                  ? "#3b82f6"
                                  : planObj.color.includes("purple")
                                    ? "#8b5cf6"
                                    : "#10b981",
                              }}
                            >
                              <div className="flex justify-between items-center">
                                <div>
                                  <h5 className="font-bold">{planObj.label}</h5>
                                  <p className="text-sm text-muted-foreground">
                                    {language === "en" ? "Active since: " : "Actif depuis: "}
                                    12 Jan 2023
                                  </p>
                                </div>
                                <Badge className={planObj.color}>{language === "en" ? "Active" : "Actif"}</Badge>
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
                            ? "This user has not subscribed to any plan yet."
                            : "Cet utilisateur n'a pas encore souscrit à un plan."}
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
                        {user.plans.map((planId, index) => {
                          const localizedPlans = getLocalizedPlans()
                          const planObj = localizedPlans.find((p) => p.id === planId)
                          if (!planObj) return null

                          const amount = planId === "basic" ? "29€" : planId === "premium" ? "99€" : "299€"
                          const date = new Date()
                          date.setMonth(date.getMonth() - index)

                          return (
                            <TableRow key={`${planId}-${index}`}>
                              <TableCell>{date.toLocaleDateString(language === "en" ? "en-US" : "fr-FR")}</TableCell>
                              <TableCell>{planObj.label}</TableCell>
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
    </div>
  )
}

