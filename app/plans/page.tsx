"use client"

import { useState } from "react"
import { PlanList } from "@/components/plans/plan-list"
import { AddPlanForm, type PlanFormValues } from "@/components/plans/add-plan-form"
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"
import { useLanguage } from "@/contexts/LanguageContext"

export default function PlansPage() {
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
    <div className="container mx-auto py-10 px-4 md:px-6">
      <h1 className="text-3xl font-bold text-primary mb-6">{t("plans.title")}</h1>
      <div className="mb-6">
        <Button onClick={() => setIsAddDialogOpen(true)} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          {t("plans.addPlan")}
        </Button>
      </div>

      <AddPlanForm open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen} onSubmit={handleAddPlan} />

      <PlanList />
    </div>
  )
}

