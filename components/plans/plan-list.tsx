"use client"

import { useState, useEffect } from "react"
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Edit, Trash2 } from "lucide-react"
import { AddPlanForm, type PlanFormValues } from "./add-plan-form"
import { motion } from "framer-motion"
import { useLanguage } from "@/contexts/LanguageContext"

interface Plan {
  id: string
  name: string
  description: string
  price: number
  features: string[]
  color: string
}

const initialPlans: Plan[] = [
  {
    id: "basic",
    name: "Plan Basique",
    description: "Parfait pour commencer",
    price: 50,
    features: [" 5 Comptes membre client  ", " Assistance par e-mail ", " 4 Comptes membre clients"],
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  },
  {
    id: "premium",
    name: "Plan Premium",
    description: "Pour les équipes en croissance",
    price: 120,
    features: [
      "Toutes les fonctionnalités du plan Basique",
      "Support prioritaire",
      "10 Comptes membre client",
      " 4 Comptes membre clients",
    ],
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  },
  {
    id: "enterprise",
    name: "Plan Entreprise",
    description: "Solutions personnalisées pour grandes entreprises",
    price: 250,
    features: [
      "Toutes les fonctionnalités du plan Premium",
      "Support dédié 24/7",
      "Utilisateurs illimités",
      "Webinaires illimités par semaine",
    ],
    color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  },
]

// English translations for initial plans
const initialPlansEN: Plan[] = [
  {
    id: "basic",
    name: "Basic Plan",
    description: "Perfect for getting started",
    price: 50,
    features: ["5 Members Client Account", "Email support", "1 Webinar per Week"],
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  },
  {
    id: "premium",
    name: "Premium Plan",
    description: "For growing teams",
    price: 120,
    features: ["All Basic Plan features", "10  Members Client Account", "4 Webinars per Week "],
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  },
  {
    id: "enterprise",
    name: "Enterprise Plan",
    description: "Custom solutions for large businesses",
    price: 250,
    features: ["All Premium Plan features", "24/7 dedicated support", "Unlimited users", "Unlimited webinars per week"],
    color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  },
]

export function PlanList() {
  const { t, language } = useLanguage()
  const [plans, setPlans] = useState<Plan[]>([])
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [currentPlan, setCurrentPlan] = useState<Plan | null>(null)

  useEffect(() => {
    setPlans(language === "en" ? initialPlansEN : initialPlans)
  }, [language])

  const handleEdit = (plan: Plan) => {
    setCurrentPlan(plan)
    setIsEditDialogOpen(true)
  }

  const handleDelete = (planId: string) => {
    setPlans(plans.filter((plan) => plan.id !== planId))
  }

  const handleUpdatePlan = (updatedPlan: PlanFormValues) => {
    const features = updatedPlan.features.split("\n").filter((feature) => feature.trim() !== "")

    const formattedPlan: Plan = {
      ...updatedPlan,
      id: updatedPlan.id || `plan-${Date.now()}`,
      features,
      color: updatedPlan.color || "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
    }

    setPlans(plans.map((plan) => (plan.id === formattedPlan.id ? formattedPlan : plan)))
  }

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map((plan, index) => (
          <motion.div
            key={plan.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            <Card
              className="flex flex-col h-full transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer"
              onClick={() => handleEdit(plan)}
            >
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  {plan.name}
                  <Badge className={`${plan.color} transition-all duration-300 hover:scale-110`}>
                    {plan.price}€ / {language === "en" ? "month" : "mois"}
                  </Badge>
                </CardTitle>
                <CardDescription>{plan.description}</CardDescription>
              </CardHeader>
              <CardContent className="flex-grow">
                <ul className="list-disc list-inside space-y-2">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="transition-all duration-300 hover:translate-x-1">
                      {feature}
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter className="flex justify-end space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleEdit(plan)
                  }}
                  className="transition-all duration-300 hover:bg-primary hover:text-primary-foreground"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  {t("plans.modify")}
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDelete(plan.id)
                  }}
                  className="transition-all duration-300 hover:bg-destructive/80"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  {t("plans.delete")}
                </Button>
              </CardFooter>
            </Card>
          </motion.div>
        ))}
      </div>

      {currentPlan && (
        <AddPlanForm
          open={isEditDialogOpen}
          onOpenChange={setIsEditDialogOpen}
          onSubmit={handleUpdatePlan}
          initialData={{
            id: currentPlan.id,
            name: currentPlan.name,
            description: currentPlan.description,
            price: currentPlan.price,
            features: currentPlan.features.join("\n"),
            color: currentPlan.color,
          }}
          isEditing={true}
        />
      )}
    </>
  )
}

