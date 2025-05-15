import type { SubscriptionStatus } from "./subscription-status"

export interface Subscription {
  id: string
  clientId: string
  planId: string
  startDate: string
  endDate: string
  status: SubscriptionStatus
  createdAt: string
  updatedAt: string
}
