"use client"

import { useState } from "react"
import { PlanList } from "@/components/plans/plan-list"
import { AddPlanForm, type PlanFormValues } from "@/components/plans/add-plan-form"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useLanguage } from "@/contexts/LanguageContext"
import { PageContainer } from "@/components/layout/page-container"
import { PageHeader } from "@/components/layout/page-header"

export function PlansPage() {
  const { t } = useLanguage()
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [plans, setPlans] = useState<any[]>([])

  const handleAddPlan = (newPlan: PlanFormValues) => {
    // Convertir les fonctionnalités de string à array
    const features = newPlan.features.split("\n").filter((feature) => feature.trim() !== "")

    const formattedPlan = {
      ...newPlan,
      id: `plan-${Date.now()}`,
      features,
      color: newPlan.color || "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
    }

    // Ajouter le nouveau plan à la liste
    setPlans([...plans, formattedPlan])
    console.log("Nouveau plan ajouté:", formattedPlan)
  }

  return (
    <PageContainer>
      <PageHeader title={t("plans.title")} className="mb-6" />
      <div className="mb-6">
        <Button onClick={() => setIsAddDialogOpen(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          {t("plans.addPlan")}
        </Button>
      </div>

      <AddPlanForm open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} onSubmit={handleAddPlan} />

      <PlanList />
    </PageContainer>
  )
}

