export enum PlanType {
  BASIC = "BASIC",
  PRO = "PRO", 
  ENTERPRISE = "ENTERPRISE",
}

export interface Plan {
  id: number
  planType: PlanType
  maxTeamMembers: number
  maxWebinars: number
  price: number
  description?: string
  features?: string[]
  color?: string
  createdAt: string
  updatedAt: string
}

export interface PlanFormValues {
  id?: number
  planType: PlanType
  maxTeamMembers: number
  maxWebinars: number
  price: number
  description: string
  features?: string[]
  color?: string
}