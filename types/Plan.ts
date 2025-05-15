export interface Plan {
  id: string | number
  name?: string 
  planType?: string 
  description?: string
  maxTeamMembers?: number
  maxWebinarsPerWeek?: number 
  maxWebinars?: number 
  monthlyPrice?: number 
  price?: number 
  features?: string | string[]
  status?: string
  createdAt?: string
  updatedAt?: string
}
