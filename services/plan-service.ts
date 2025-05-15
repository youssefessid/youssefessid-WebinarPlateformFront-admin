import axios from "@/lib/axios"
import type { Plan } from "@/types/plan"


export const getPlans = async (): Promise<Plan[]> => {
  try {
    const response = await axios.get("/api/plans/available")
    console.log("Plans fetched successfully:", response.data)
    return response.data
  } catch (error) {
    console.error("Error fetching plans:", error)
    return []
  }
}


export const getPlanById = async (id: string | number): Promise<Plan | null> => {
  try {
    const response = await axios.get(`/api/plans/${id}`)
    return response.data
  } catch (error) {
    console.error(`Error fetching plan ${id}:`, error)
    return null
  }
}


export const createPlan = async (planData: Partial<Plan>): Promise<Plan | null> => {
  try {

    const adaptedData = {
      planType: planData.planType || planData.name?.toUpperCase(),
      maxTeamMembers: planData.maxTeamMembers || 0,
      maxWebinars: planData.maxWebinars || planData.maxWebinarsPerWeek || 0,
      price: planData.price || planData.monthlyPrice || 0,
      description: planData.description || "",
    }

    console.log("Creating plan with data:", adaptedData)
    const response = await axios.post("/api/plans", adaptedData)
    console.log("Plan created successfully:", response.data)
    return response.data
  } catch (error) {
    console.error("Error creating plan:", error)
    throw error
  }
}


export const updatePlan = async (id: string | number, planData: Partial<Plan>): Promise<Plan | null> => {
  try {
    const adaptedData = {
      planType: planData.planType || planData.name?.toUpperCase(),
      maxTeamMembers: planData.maxTeamMembers || 0,
      maxWebinars: planData.maxWebinars || planData.maxWebinarsPerWeek || 0,
      price: planData.price || planData.monthlyPrice || 0,
      description: planData.description || "",
    }

    console.log(`Updating plan ${id} with data:`, adaptedData)
    const response = await axios.put(`/api/plans/${id}`, adaptedData)
    console.log("Plan updated successfully:", response.data)
    return response.data
  } catch (error) {
    console.error(`Error updating plan ${id}:`, error)
    throw error
  }
}


export const deletePlan = async (id: string | number): Promise<boolean> => {
  try {
    console.log(`Deleting plan ${id}`)
    await axios.delete(`/api/plans/${id}`)
    console.log(`Plan ${id} deleted successfully`)
    return true
  } catch (error) {
    console.error(`Error deleting plan ${id}:`, error)
    return false
  }
}
