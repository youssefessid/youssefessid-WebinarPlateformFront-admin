import axios from "@/lib/axios"
import type { Subscription } from "@/types/subscription"
import type { SubscriptionStatus } from "@/types/subscription-status"


export const getSubscriptions = async (): Promise<Subscription[]> => {
  const response = await axios.get("/api/subscriptions")
  return response.data
}


export const createSubscription = async (
  clientId: string,
  planId: string,
  startDate: string,
): Promise<Subscription> => {
  const response = await axios.post(`/api/subscriptions?clientId=${clientId}&planId=${planId}&startDate=${startDate}`)
  return response.data
}


export const getClientSubscriptionHistory = async (clientId: string): Promise<Subscription[]> => {
  const response = await axios.get(`/api/subscriptions/client/${clientId}/history`)
  return response.data
}


export const getActiveSubscriptionsForClient = async (clientId: string): Promise<Subscription[]> => {
  const response = await axios.get(`/api/subscriptions/client/${clientId}/active`)
  return response.data
}


export const updateSubscriptionStatus = async (
  subscriptionId: string,
  status: SubscriptionStatus,
): Promise<Subscription> => {
  const response = await axios.put(`/api/subscriptions/${subscriptionId}/status?status=${status}`)
  return response.data
}


export const cancelSubscription = async (subscriptionId: string): Promise<void> => {
  await axios.put(`/api/subscriptions/${subscriptionId}/cancel`)
}
