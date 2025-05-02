"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
import { useLanguage } from "@/contexts/LanguageContext"
import { type Plan, type PlanFormValues, PlanType } from "@/types/Plan"
import { AddPlanForm } from "./add-plan-form"
import { Loader2, Edit, Trash, RefreshCw } from "lucide-react"
import { usePlanStore } from "@/store/planStore"

interface PlanListProps {
  plans?: Plan[]
}

export function PlanList({ plans: propPlans }: PlanListProps) {
  const { t } = useLanguage()
  const {
    plans: storePlans,
    isLoading,
    error,
    fetchPlans,
    getAvailablePlans,
    getPlanById,
    createPlan,
    updatePlan,
    deletePlan,
  } = usePlanStore()

  const plans = propPlans || storePlans

  const [isAddPlanOpen, setIsAddPlanOpen] = useState(false)
  const [isEditPlanOpen, setIsEditPlanOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [currentPlan, setCurrentPlan] = useState<Plan | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)
  const [editingPlanId, setEditingPlanId] = useState<number | null>(null)

  useEffect(() => {
    getAvailablePlans()
  }, [getAvailablePlans, refreshKey])

  const handleAddPlan = async (values: PlanFormValues) => {
    await createPlan(values)
    setRefreshKey((prev) => prev + 1)
  }

  const handleEditPlan = async (values: PlanFormValues) => {
    if (editingPlanId) {
      await updatePlan(editingPlanId, values)
      setIsEditPlanOpen(false)
      setEditingPlanId(null)
      setCurrentPlan(null)
      setRefreshKey((prev) => prev + 1)
    }
  }

  const handleDeletePlan = async () => {
    if (currentPlan?.id) {
      await deletePlan(Number(currentPlan.id))
      setIsDeleteDialogOpen(false)
      setCurrentPlan(null)
      setRefreshKey((prev) => prev + 1)
    }
  }

  const openEditDialog = async (plan: Plan) => {
    // Get the latest plan data from the server to ensure we have the most up-to-date information
    try {
      const planId = Number(plan.id)
      setEditingPlanId(planId)

      // Fetch the latest plan data
      const latestPlan = await getPlanById(planId)
      if (latestPlan) {
        setCurrentPlan(latestPlan)
        setIsEditPlanOpen(true)
      } else {
        console.error("Failed to fetch the latest plan data")
      }
    } catch (error) {
      console.error("Error opening edit dialog:", error)
    }
  }

  const openDeleteDialog = (plan: Plan) => {
    setCurrentPlan(plan)
    setIsDeleteDialogOpen(true)
  }

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1)
  }

  const getPlanTypeLabel = (planType: PlanType) => {
    switch (planType) {
      case PlanType.BASIC:
        return "Basic"
      case PlanType.PREMIUM:
        return "Pro"
      case PlanType.ENTERPRISE:
        return "Enterprise"
      default:
        return planType
    }
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <p className="text-red-500">{error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">{t("plans.availablePlans")}</h2>
        <div className="flex space-x-2">
          <Button variant="outline" size="icon" onClick={handleRefresh} title={t("common.refresh")}>
            <RefreshCw className="h-4 w-4" />
          </Button>
          <Button onClick={() => setIsAddPlanOpen(true)}>{t("plans.addPlan")}</Button>
        </div>
      </div>

      {plans.length === 0 ? (
        <div className="text-center p-8 border rounded-lg bg-gray-50 dark:bg-gray-800">
          <p className="text-gray-500 dark:text-gray-400">{t("plans.noPlansAvailable")}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card key={`${plan.id}-${refreshKey}`} className="flex flex-col">
              <CardHeader className={`${plan.color || ""} rounded-t-lg`}>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-xl">{getPlanTypeLabel(plan.planType)}</CardTitle>
                  <div className="text-2xl font-bold">
                    ${plan.price}
                    <span className="text-sm font-normal">/mo</span>
                  </div>
                </div>
                <p className="text-sm mt-2">{plan.description}</p>
              </CardHeader>
              <CardContent className="flex-grow py-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">
                      {plan.maxTeamMembers} {t("plans.teamMembers")}
                    </Badge>
                    <Badge variant="outline">
                      {plan.maxWebinars} {t("plans.webinars")}
                    </Badge>
                  </div>
                  <ul className="space-y-2 mt-4">
                    {Array.isArray(plan.features) ? (
                      plan.features.map((feature, index) => (
                        <li key={index} className="flex items-start">
                          <span className="mr-2">•</span>
                          <span>{feature}</span>
                        </li>
                      ))
                    ) : (
                      <li className="flex items-start">
                        <span className="mr-2">•</span>
                        <span>{plan.features}</span>
                      </li>
                    )}
                  </ul>
                </div>
              </CardContent>
              <CardFooter className="pt-2 pb-4 flex justify-between">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    openEditDialog(plan)
                  }}
                >
                  <Edit className="h-4 w-4 mr-2" />
                  {t("plans.edit")}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    openDeleteDialog(plan)
                  }}
                >
                  <Trash className="h-4 w-4 mr-2" />
                  {t("plans.delete")}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      <AddPlanForm open={isAddPlanOpen} onOpenChange={setIsAddPlanOpen} onSubmit={handleAddPlan} />

      {currentPlan && (
        <AddPlanForm
          key={`edit-form-${currentPlan.id}`}
          open={isEditPlanOpen}
          onOpenChange={(open) => {
            setIsEditPlanOpen(open)
            if (!open) {
              setCurrentPlan(null)
              setEditingPlanId(null)
            }
          }}
          onSubmit={handleEditPlan}
          initialData={{
            id: currentPlan.id,
            planType: currentPlan.planType,
            maxTeamMembers: currentPlan.maxTeamMembers,
            maxWebinars: currentPlan.maxWebinars,
            price: currentPlan.price,
            description: currentPlan.description,
            features: Array.isArray(currentPlan.features) ? currentPlan.features.join("\n") : currentPlan.features,
            color: currentPlan.color,
          }}
          isEditing
        />
      )}

      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("plans.confirmDelete")}</AlertDialogTitle>
            <AlertDialogDescription>{t("plans.deleteWarning")}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("users.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeletePlan} className="bg-red-600 hover:bg-red-700">
              {t("plans.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
