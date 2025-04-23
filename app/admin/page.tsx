"use client"

import { useState, useMemo, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Plus } from "lucide-react"
import { useData } from "@/contexts/DataContext"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useEnterpriseStore, type Enterprise } from "@/store/enterpriseStore"
import { useLanguage } from "@/contexts/LanguageContext"
import { useRouter } from "next/navigation"
import { DataTable } from "@/components/ui/data-display/data-table"
import { ActionButtons } from "@/components/ui/actions/action-buttons"
import { PlanBadge } from "@/components/ui/data-display/plan-badge"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { Loader2 } from "lucide-react"
import { AuthCheck } from "@/components/auth/guards/auth-check"

type SortCriterion = "name" | "industry" | "size" | "plan"

export default function AdminPage() {
  const router = useRouter()
  const { industries, companySizes, isLoading, error, refreshData } = useData()
  const { enterprises, updateEnterprise, deleteEnterprise } = useEnterpriseStore()
  const [editingEnterprise, setEditingEnterprise] = useState<Enterprise | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [sortCriterion, setSortCriterion] = useState<SortCriterion>("name")
  const [sortDirection, setSortDirection] = useState<"ascending" | "descending">("ascending")
  const { t, language } = useLanguage()
  const [isClientLoaded, setIsClientLoaded] = useState(false)

  useEffect(() => {
    setIsClientLoaded(true)
  }, [])

  const handleEdit = (enterprise: Enterprise) => {
    setEditingEnterprise(enterprise)
    setIsDialogOpen(true)
  }

  const handleDelete = (enterpriseId: string) => {
    deleteEnterprise(enterpriseId)
  }

  const handleSave = (updatedEnterprise: Enterprise) => {
    updateEnterprise(updatedEnterprise)
    setIsDialogOpen(false)
  }

  const handleViewDetails = (enterprise: Enterprise) => {
    // Rediriger vers la page de détails de l'entreprise
    router.push(`/admin/enterprises/${enterprise.id}`)
  }

  const handleSort = (criterion: SortCriterion) => {
    if (criterion === sortCriterion) {
      setSortDirection(sortDirection === "ascending" ? "descending" : "ascending")
    } else {
      setSortCriterion(criterion)
      setSortDirection("ascending")
    }
  }

  const sortedEnterprises = useMemo(() => {
    return [...enterprises].sort((a, b) => {
      let compareA, compareB
      switch (sortCriterion) {
        case "name":
          compareA = a.name.toLowerCase()
          compareB = b.name.toLowerCase()
          break
        case "industry":
          compareA = a.industry.toLowerCase()
          compareB = b.industry.toLowerCase()
          break
        case "size":
          compareA = a.size.toLowerCase()
          compareB = b.size.toLowerCase()
          break
        case "plan":
          compareA = a.plans[0] || ""
          compareB = b.plans[0] || ""
          break
        default:
          return 0
      }
      if (compareA < compareB) return sortDirection === "ascending" ? -1 : 1
      if (compareA > compareB) return sortDirection === "ascending" ? 1 : -1
      return 0
    })
  }, [enterprises, sortCriterion, sortDirection])

  const filteredEnterprises = useMemo(() => {
    return sortedEnterprises.filter(
      (enterprise) =>
        enterprise.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enterprise.contactEmail.toLowerCase().includes(searchTerm.toLowerCase()) ||
        enterprise.industry.toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [sortedEnterprises, searchTerm])

  // Get industry label
  const getIndustryLabel = (value: string) => {
    const industry = industries.find((i) => i.value === value)
    return industry ? industry.label : value
  }

  // Get company size label
  const getCompanySizeLabel = (value: string) => {
    const size = companySizes.find((s) => s.value === value)
    return size ? size.label : value
  }

  // Define table columns
  const columns = [
    {
      key: "name",
      header: t("enterprise.name"),
      cell: (enterprise: Enterprise) => enterprise.name,
      enableSorting: true,
      enableFiltering: true,
    },
    {
      key: "industry",
      header: t("enterprise.industry"),
      cell: (enterprise: Enterprise) => {
        return getIndustryLabel(enterprise.industry)
      },
      enableSorting: true,
      enableFiltering: true,
      filterValue: (enterprise: Enterprise) => getIndustryLabel(enterprise.industry),
    },
    {
      key: "size",
      header: t("enterprise.size"),
      cell: (enterprise: Enterprise) => {
        return getCompanySizeLabel(enterprise.size)
      },
      enableSorting: true,
      enableFiltering: true,
      filterValue: (enterprise: Enterprise) => getCompanySizeLabel(enterprise.size),
    },
    {
      key: "plans",
      header: t("enterprise.plans"),
      cell: (enterprise: Enterprise) => (
        <div className="flex flex-wrap gap-1">
          {enterprise.plans.map((plan) => (
            <PlanBadge key={plan} planId={plan} size="sm" />
          ))}
        </div>
      ),
      enableSorting: true,
      enableFiltering: true,
      // Ajouter cette fonction pour permettre le filtrage par plan
      filterValue: (enterprise: Enterprise) => {
        // Convertir les plans en texte filtrable
        return enterprise.plans
          .map((plan) => {
            switch (plan) {
              case "basic":
                return language === "en" ? "Basic Plan" : "Plan Basique"
              case "premium":
                return language === "en" ? "Premium Plan" : "Plan Premium"
              case "enterprise":
                return language === "en" ? "Enterprise Plan" : "Plan Entreprise"
              default:
                return plan
            }
          })
          .join(" ")
      },
    },
    {
      key: "actions",
      header: t("enterprise.actions"),
      cell: (enterprise: Enterprise) => (
        <ActionButtons
          onView={() => handleViewDetails(enterprise)}
          onEdit={() => handleEdit(enterprise)}
          onDelete={() => handleDelete(enterprise.id)}
        />
      ),
      enableSorting: false,
      enableFiltering: false,
    },
  ]

  if (!isClientLoaded || isLoading) {
    return (
      <Card className="w-full border-accent">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-bold">{t("enterprise.management")}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="flex justify-center items-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">{t("enterprise.loading") || "Loading enterprises..."}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <AuthCheck />
      <h1 className="text-3xl font-bold text-center mb-8 text-primary">
        {language === "en" ? "Entreprise Management" : "Gestion des Entreprises"}
      </h1>

      <Card className="w-full border-accent">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-bold">{t("enterprise.management")}</CardTitle>
            <Button onClick={() => router.push("/admin/add-enterprise")} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              {t("enterprise.addEnterprise")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-4 mt-4">
            {error && (
              <Alert variant="destructive" className="mb-4">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {isLoading ? (
              <div className="flex justify-center items-center py-12">
                <LoadingSpinner text={t("enterprise.loading") || "Loading enterprises..."} />
              </div>
            ) : (
              <DataTable
                data={enterprises}
                columns={columns}
                keyExtractor={(enterprise) => enterprise.id}
                emptyMessage={t("enterprise.noEnterprises")}
                onSort={(key, direction) => {
                  setSortCriterion(key as SortCriterion)
                  setSortDirection(direction)
                }}
              />
            )}

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogContent className="max-w-3xl">
                <DialogHeader>
                  <DialogTitle>{t("enterprise.editEnterprise")}</DialogTitle>
                </DialogHeader>
                {editingEnterprise && (
                  <Tabs defaultValue="details" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                      <TabsTrigger value="details">{t("tabs.details")}</TabsTrigger>
                      <TabsTrigger value="plan">{t("enterprise.plans")}</TabsTrigger>
                    </TabsList>
                    <TabsContent value="details">
                      <div className="space-y-4">
                        <div>
                          <Label htmlFor="name">{t("enterprise.name")}</Label>
                          <Input
                            id="name"
                            value={editingEnterprise.name}
                            onChange={(e) => setEditingEnterprise({ ...editingEnterprise, name: e.target.value })}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="contactEmail">{t("enterprise.contactEmail")}</Label>
                            <Input
                              id="contactEmail"
                              type="email"
                              value={editingEnterprise.contactEmail}
                              onChange={(e) =>
                                setEditingEnterprise({ ...editingEnterprise, contactEmail: e.target.value })
                              }
                            />
                          </div>
                          <div>
                            <Label htmlFor="contactPhone">{t("enterprise.contactPhone")}</Label>
                            <Input
                              id="contactPhone"
                              value={editingEnterprise.contactPhone}
                              onChange={(e) =>
                                setEditingEnterprise({ ...editingEnterprise, contactPhone: e.target.value })
                              }
                            />
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="address">{t("enterprise.address")}</Label>
                          <Input
                            id="address"
                            value={editingEnterprise.address}
                            onChange={(e) => setEditingEnterprise({ ...editingEnterprise, address: e.target.value })}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="industry">{t("enterprise.industry")}</Label>
                            {isLoading ? (
                              <div className="h-10 w-full bg-muted animate-pulse rounded-md"></div>
                            ) : (
                              <Select
                                value={editingEnterprise.industry}
                                onValueChange={(value) =>
                                  setEditingEnterprise({ ...editingEnterprise, industry: value })
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue
                                    placeholder={
                                      language === "en" ? "Select an industry" : "Sélectionnez un secteur d'activité"
                                    }
                                  />
                                </SelectTrigger>
                                <SelectContent>
                                  {industries.map((industry) => (
                                    <SelectItem key={industry.value} value={industry.value}>
                                      {industry.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          </div>
                          <div>
                            <Label htmlFor="size">{t("enterprise.size")}</Label>
                            {isLoading ? (
                              <div className="h-10 w-full bg-muted animate-pulse rounded-md"></div>
                            ) : (
                              <Select
                                value={editingEnterprise.size}
                                onValueChange={(value) => setEditingEnterprise({ ...editingEnterprise, size: value })}
                              >
                                <SelectTrigger>
                                  <SelectValue
                                    placeholder={
                                      language === "en"
                                        ? "Select company size"
                                        : "Sélectionnez la taille de l'entreprise"
                                    }
                                  />
                                </SelectTrigger>
                                <SelectContent>
                                  {companySizes.map((size) => (
                                    <SelectItem key={size.value} value={size.value}>
                                      {size.label}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            )}
                          </div>
                        </div>
                      </div>
                    </TabsContent>
                    <TabsContent value="plan">
                      <div className="space-y-4">
                        <Label>{language === "en" ? "Select Plan" : "Sélectionner un Plan"}</Label>
                        <RadioGroup
                          value={editingEnterprise.plans[0] || ""}
                          onValueChange={(value) => {
                            setEditingEnterprise({
                              ...editingEnterprise,
                              plans: [value],
                            })
                          }}
                          className="space-y-4"
                        >
                          {["basic", "premium", "enterprise"].map((plan) => (
                            <div key={plan} className="flex items-center space-x-2 rounded-md border p-4">
                              <RadioGroupItem value={plan} id={`edit-${plan}`} />
                              <Label htmlFor={`edit-${plan}`} className="flex-1">
                                <div className="font-medium">
                                  {plan === "basic"
                                    ? language === "en"
                                      ? "Basic Plan"
                                      : "Plan Basique"
                                    : plan === "premium"
                                      ? language === "en"
                                        ? "Premium Plan"
                                        : "Plan Premium"
                                      : language === "en"
                                        ? "Enterprise Plan"
                                        : "Plan Entreprise"}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {plan === "basic" ? "29€" : plan === "premium" ? "99€" : "299€"} /
                                  {language === "en" ? " month" : " mois"}
                                </div>
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </div>
                    </TabsContent>
                  </Tabs>
                )}
                <div className="flex justify-end space-x-2 mt-4">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    {t("enterprise.cancel")}
                  </Button>
                  <Button onClick={() => handleSave(editingEnterprise!)}>{t("enterprise.save")}</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>
    </main>
  )
}
