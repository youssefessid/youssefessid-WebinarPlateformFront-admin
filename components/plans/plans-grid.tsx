"use client"

import { useState, useEffect, useMemo } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { PlanDialog } from "@/components/plans/plan-dialog"
import { useToast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Check, Edit, Plus, Trash2, Loader2, RefreshCw } from "lucide-react"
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
import { PlanTypeFilter } from "@/components/plans/plan-type-filter"
import type { Plan } from "@/types/plan"
import { getPlans, createPlan, updatePlan, deletePlan } from "@/services/plan-service"

export function PlansGrid() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const [plans, setPlans] = useState<Plan[]>([])
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [currentPlan, setCurrentPlan] = useState<any>(null)
  const [planToDelete, setPlanToDelete] = useState<any>(null)
  const [planTypeFilter, setPlanTypeFilter] = useState("all")
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [fetchError, setFetchError] = useState<string | null>(null)

  
  useEffect(() => {
    fetchPlans()
  }, [])

  const fetchPlans = async () => {
    setIsLoading(true)
    setFetchError(null)
    try {
      const data = await getPlans()
      console.log("Fetched plans:", data)
      setPlans(data || [])
    } catch (error) {
      console.error("Error fetching plans:", error)
      setFetchError("Failed to fetch plans. Please try again.")
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("fetchError")  ,
      })
    } finally {
      setIsLoading(false)
    }
  }

  const filteredPlans = useMemo(() => {
    return plans.filter((plan) => {
      const planTypeName = plan.planType || plan.name || ""
      const matchesPlanType = planTypeFilter === "all" || planTypeName.toLowerCase() === planTypeFilter.toLowerCase()
      return matchesPlanType
    })
  }, [plans, planTypeFilter])

  const handleAdd = () => {
    setCurrentPlan(null)
    setIsDialogOpen(true)
  }

  const handleEdit = (plan: any) => {
    setCurrentPlan(plan)
    setIsDialogOpen(true)
  }

  const handleDeleteClick = (plan: any) => {
    setPlanToDelete(plan)
  }

  const handleConfirmDelete = async () => {
    if (planToDelete) {
      setIsDeleting(true)
      try {

        await deletePlan(planToDelete.id)
        setPlans(plans.filter((p) => p.id !== planToDelete.id))
        toast({
          title: t("common.success"),
          description: `${getPlanName(planToDelete)} ${t("common.delete").toLowerCase()}`,
        })
      } catch (error) {
        console.error("Error deleting plan:", error)
        toast({
          variant: "destructive",
          title: t("Error"),
          description: t("deleteError") || "Failed to delete plan",
        })
      } finally {
        setIsDeleting(false)
        setPlanToDelete(null)
      }
    }
  }

  const handleSave = async (plan: any) => {
    setIsSaving(true)
    try {
      if (plan.id) {
        const updatedPlan = await updatePlan(plan.id, plan)
        if (updatedPlan) {
          setPlans(plans.map((p) => (p.id === plan.id ? updatedPlan : p)))
          toast({
            title: t("common.success"),
            description: `${getPlanName(plan)} ${t("common.update").toLowerCase()}`,
          })
        }
      } else {
        const newPlan = await createPlan(plan)
        if (newPlan) {
          setPlans([...plans, newPlan])
          toast({
            title: t("common.success"),
            description: `${getPlanName(plan)} ${t("common.create").toLowerCase()}`,
          })
        }
      }
      setIsDialogOpen(false)
    } catch (error) {
      console.error("Error saving plan:", error)
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("saveError") || "Failed to save plan",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const getCardColor = (planName: string) => {
    switch (planName?.toLowerCase()) {
      case "basic":
        return "border-secondary"
      case "pro":
        return "border-primary"
      case "enterprise":
        return "border-accent"
      default:
        return ""
    }
  }

  const getBadgeColor = (planName: string) => {
    switch (planName?.toLowerCase()) {
      case "basic":
        return "bg-secondary text-secondary-foreground"
      case "pro":
        return "bg-primary text-primary-foreground"
      case "enterprise":
        return "bg-accent text-accent-foreground"
      default:
        return ""
    }
  }

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-500 text-white"
      case "expired":
        return "bg-red-500 text-white"
      case "cancelled":
        return "bg-yellow-500 text-white"
      case "paid":
        return "bg-blue-500 text-white"
      case "inactive":
        return "bg-gray-500 text-white"
      default:
        return "bg-gray-500 text-white"
    }
  }

  const getPlanName = (plan: any) => {
    return plan.planType || plan.name || "Unknown"
  }

  const getPlanPrice = (plan: any) => {
    return plan.price || plan.monthlyPrice || 0
  }

  const getPlanFeatures = (plan: any) => {
    if (!plan.features) return ""
    if (Array.isArray(plan.features)) {
      return plan.features.join(", ")
    }
    return plan.features || ""
  }

  const getMaxWebinars = (plan: any) => {
    return plan.maxWebinars || plan.maxWebinarsPerWeek || 0
  }

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <PlanTypeFilter onPlanTypeChange={setPlanTypeFilter} />
          <Button variant="outline" size="icon" onClick={fetchPlans} disabled={isLoading} title="Refresh plans">
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
        <Button onClick={handleAdd} className="bg-primary hover:bg-primary/90">
          <Plus className="mr-2 h-4 w-4" />
          {t("plans.add")}
        </Button>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2 text-muted-foreground">{t("common.loading")}</span>
        </div>
      ) : fetchError ? (
        <div className="flex h-40 flex-col items-center justify-center rounded-md border border-dashed border-destructive p-4">
          <p className="text-destructive mb-4">{fetchError}</p>
          <Button variant="outline" onClick={fetchPlans}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Réessayer
          </Button>
        </div>
      ) : filteredPlans.length === 0 ? (
        <div className="flex h-40 items-center justify-center rounded-md border border-dashed">
          <p className="text-muted-foreground">{t("common.noData")}</p>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredPlans.map((plan) => (
            <Card key={plan.id} className={`overflow-hidden ${getCardColor(getPlanName(plan))}`}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Badge className={`mb-2 ${getBadgeColor(getPlanName(plan))}`}>{getPlanName(plan)}</Badge>
                  {plan.status && (
                    <Badge className={getStatusBadgeColor(plan.status)}>{t(`status.${plan.status}`)}</Badge>
                  )}
                </div>
                <CardTitle className="text-2xl">${getPlanPrice(plan).toFixed(2)}/mo</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center">
                    <Check className="mr-2 h-4 w-4 text-green-500" />
                    <span>
                      {t("plans.maxTeamMembers")}: {plan.maxTeamMembers || 0}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <Check className="mr-2 h-4 w-4 text-green-500" />
                    <span>
                      {t("plans.maxWebinarsPerWeek")}: {getMaxWebinars(plan)}
                    </span>
                  </div>
                </div>
                {getPlanFeatures(plan) && (
                  <div>
                    <h4 className="mb-2 font-medium">{t("plans.features")}</h4>
                    <ul className="space-y-1">
                      {getPlanFeatures(plan)
                        .split(",")
                        .map((feature, index) => (
                          <li key={index} className="flex items-start">
                            <Check className="mr-2 mt-0.5 h-4 w-4 text-green-500 shrink-0" />
                            <span className="text-sm">{feature.trim()}</span>
                          </li>
                        ))}
                    </ul>
                  </div>
                )}
              </CardContent>
              <CardFooter className="flex justify-between border-t p-4">
                <Button variant="outline" size="sm" onClick={() => handleEdit(plan)}>
                  <Edit className="mr-2 h-4 w-4" />
                  {t("common.edit")}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteClick(plan)}
                  className="text-destructive"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  {t("common.delete")}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <PlanDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        plan={currentPlan}
        onSave={handleSave}
        isSaving={isSaving}
      />

      <AlertDialog open={!!planToDelete} onOpenChange={(open) => !open && setPlanToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("plans.deleteConfirmTitle")}</AlertDialogTitle>
            <AlertDialogDescription>{t("plans.deleteConfirmDescription")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              className="bg-destructive text-destructive-foreground"
              disabled={isDeleting}
            >
              {isDeleting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  {t("common.deleting")}
                </>
              ) : (
                t("common.delete")
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
