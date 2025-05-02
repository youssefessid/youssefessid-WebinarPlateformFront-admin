"use client"

import { create } from "zustand"
import { type Plan, type PlanFormValues, PlanType } from "@/types/Plan"

interface PlanState {
  plans: Plan[]
  isLoading: boolean
  error: string | null
  fetchPlans: () => Promise<void>
  getAvailablePlans: () => Promise<void>
  getPlanById: (id: number) => Promise<Plan | undefined>
  createPlan: (plan: PlanFormValues) => Promise<Plan | undefined>
  updatePlan: (id: number, plan: PlanFormValues) => Promise<Plan | undefined>
  deletePlan: (id: number) => Promise<boolean>
}

const API_BASE_URL = "https://22g4e9l7oa.execute-api.eu-west-1.amazonaws.com/dev"

// Helper function to generate features based on plan data
const generateFeatures = (maxTeamMembers: number, maxWebinars: number): string[] => {
  return [
    `Up to ${maxTeamMembers} team members`,
    `${maxWebinars} webinars per week`,
    maxTeamMembers > 10 ? "Premium support" : "Standard support",
  ]
}

// Helper function to map API plan to UI plan with features and colors
const mapApiPlanToUiPlan = (plan: any): Plan => {
  const featuresArray = generateFeatures(plan.maxTeamMembers, plan.maxWebinars)

  let color = "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
  if (plan.planType === PlanType.PRO) { // Now matches "PRO"
    color = "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
  } else if (plan.planType === PlanType.ENTERPRISE) {
    color = "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
  }

  return {
    ...plan,
    features: featuresArray,
    color,
    price: typeof plan.price === "string" ? Number.parseFloat(plan.price) : plan.price,
  }
}

export const usePlanStore = create<PlanState>((set, get) => ({
  plans: [],
  isLoading: false,
  error: null,

  fetchPlans: async () => {
    set({ isLoading: true, error: null })
    try {
      console.log("Fetching plans from:", `${API_BASE_URL}/api/plans`)
      const response = await fetch(`${API_BASE_URL}/api/plans`)
      if (!response.ok) {
        throw new Error("Failed to fetch plans")
      }
      const data = await response.json()
      console.log("Fetched plans:", data)
      const uiPlans = data.map((plan: any) => mapApiPlanToUiPlan(plan))
      set({ plans: uiPlans, isLoading: false })
    } catch (error: any) {
      console.error("Error fetching plans:", error)
      set({ error: error.message, isLoading: false })
    }
  },

  getAvailablePlans: async () => {
    set({ isLoading: true, error: null })
    try {
      console.log("Fetching available plans from:", `${API_BASE_URL}/api/plans/available`)
      const response = await fetch(`${API_BASE_URL}/api/plans/available`)
      if (!response.ok) {
        throw new Error("Failed to fetch available plans")
      }
      const data = await response.json()
      console.log("Fetched available plans:", data)
      const uiPlans = data.map((plan: any) => mapApiPlanToUiPlan(plan))
      set({ plans: uiPlans, isLoading: false })
    } catch (error: any) {
      console.error("Error fetching available plans:", error)
      set({ error: error.message, isLoading: false })
    }
  },

  getPlanById: async (id: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/plans/${id}`)
      if (!response.ok) {
        throw new Error("Failed to fetch plan")
      }
      const data = await response.json()
      set({ isLoading: false })
      return mapApiPlanToUiPlan(data) as Plan
    } catch (error: any) {
      console.error("Error fetching plan:", error)
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  createPlan: async (plan: PlanFormValues) => {
    set({ isLoading: true, error: null })
    try {
      const apiPlan = {
        planType: plan.planType,
        maxTeamMembers: plan.maxTeamMembers,
        maxWebinars: plan.maxWebinars,
        price: plan.price,
        description: plan.description,
      }

      const response = await fetch(`${API_BASE_URL}/api/plans`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(apiPlan),
      })

      if (!response.ok) {
        throw new Error("Failed to create plan")
      }

      const newPlan = await response.json()
      const uiPlan = mapApiPlanToUiPlan(newPlan)

      set((state) => ({
        plans: [...state.plans, uiPlan],
        isLoading: false,
      }))

      return uiPlan
    } catch (error: any) {
      console.error("Error creating plan:", error)
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  updatePlan: async (id: number, plan: PlanFormValues) => {
    set({ isLoading: true, error: null })
    try {
      const apiPlan = {
        planType: plan.planType,
        maxTeamMembers: plan.maxTeamMembers,
        maxWebinars: plan.maxWebinars,
        price: plan.price,
        description: plan.description,
      }

      const response = await fetch(`${API_BASE_URL}/api/plans/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(apiPlan),
      })

      if (!response.ok) {
        throw new Error("Failed to update plan")
      }

      const updatedPlan = await response.json()
      const updatedUiPlan = {
        ...updatedPlan,
        features: generateFeatures(plan.maxTeamMembers, plan.maxWebinars),
        color:
          plan.color ||
          (updatedPlan.planType === PlanType.PRO
            ? "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300"
            : updatedPlan.planType === PlanType.ENTERPRISE
              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
              : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"),
        price: typeof updatedPlan.price === "string" ? Number.parseFloat(updatedPlan.price) : updatedPlan.price,
      }

      set((state) => ({
        plans: state.plans.map((p) => (p.id === id ? updatedUiPlan : p)),
        isLoading: false,
      }))

      return updatedUiPlan
    } catch (error: any) {
      console.error("Error updating plan:", error)
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  deletePlan: async (id: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/plans/${id}`, {
        method: "DELETE",
      })

      if (!response.ok) {
        throw new Error("Failed to delete plan")
      }

      set((state) => ({
        plans: state.plans.filter((p) => p.id !== id),
        isLoading: false,
      }))

      return true
    } catch (error: any) {
      console.error("Error deleting plan:", error)
      set({ error: error.message, isLoading: false })
      return false
    }
  },
}))