import create from "zustand"
import type { Plan } from "../types/Plan"

interface PlanStore {
  plans: Plan[]
  addPlan: (plan: Plan) => void
  updatePlan: (updatedPlan: Plan) => void
  deletePlan: (planId: string) => void
}

export const usePlanStore = create<PlanStore>((set) => ({
  plans: [],
  addPlan: (plan) => set((state) => ({ plans: [...state.plans, plan] })),
  updatePlan: (updatedPlan) =>
    set((state) => ({
      plans: state.plans.map((plan) => (plan.id === updatedPlan.id ? updatedPlan : plan)),
    })),
  deletePlan: (planId) =>
    set((state) => ({
      plans: state.plans.filter((plan) => plan.id !== planId),
    })),
}))

