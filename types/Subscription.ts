export enum SubscriptionStatus {
  ACTIVE = "ACTIVE",
  CANCELLED = "CANCELLED",
  EXPIRED = "EXPIRED",
  PAID = "PAID",
  INACTIVE = "INACTIVE",
}

export interface Subscription {
  id: number
  planId: number | null
  clientId: number | null
  startDate: string
  endDate: string
  status: SubscriptionStatus
  createdAt: string
  updatedAt: string
}