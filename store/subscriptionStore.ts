"use client"

import { create } from "zustand"
import type { Subscription } from "@/types/Subscription"
import { SubscriptionStatus } from "@/types/Subscription"

interface SubscriptionState {
  subscriptions: Subscription[]
  isLoading: boolean
  error: string | null
  fetchSubscriptions: () => Promise<void>
  getSubscriptionById: (id: number) => Promise<Subscription | undefined>
  createSubscription: (clientId: number, planId: number, startDate: string) => Promise<Subscription | undefined>
  updateSubscriptionStatus: (id: number, status: SubscriptionStatus) => Promise<Subscription | undefined>
  cancelSubscription: (id: number) => Promise<boolean>
  getClientSubscriptionHistory: (clientId: number) => Promise<Subscription[] | undefined>
  getActiveSubscriptionsForClient: (clientId: number) => Promise<Subscription[] | undefined>
}

const API_BASE_URL = "https://22g4e9l7oa.execute-api.eu-west-1.amazonaws.com/dev"

// Helper function to convert array dates to string format
const formatArrayDate = (dateArray: number[]): string => {
  if (!Array.isArray(dateArray)) return dateArray

  // Handle date arrays [year, month, day]
  if (dateArray.length >= 3) {
    return `${dateArray[0]}-${String(dateArray[1]).padStart(2, "0")}-${String(dateArray[2]).padStart(2, "0")}`
  }
  return dateArray.toString()
}

// Helper function to convert array datetime to string format
const formatArrayDateTime = (dateTimeArray: number[]): string => {
  if (!Array.isArray(dateTimeArray)) return dateTimeArray

  // Handle datetime arrays [year, month, day, hour, minute, second, ...]
  if (dateTimeArray.length >= 5) {
    return `${dateTimeArray[0]}-${String(dateTimeArray[1]).padStart(2, "0")}-${String(dateTimeArray[2]).padStart(2, "0")} ${String(dateTimeArray[3]).padStart(2, "0")}:${String(dateTimeArray[4]).padStart(2, "0")}`
  }
  return dateTimeArray.toString()
}

export const useSubscriptionStore = create<SubscriptionState>((set) => ({
  subscriptions: [],
  isLoading: false,
  error: null,

  fetchSubscriptions: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions`)
      if (!response.ok) {
        throw new Error("Failed to fetch subscriptions")
      }

      const data = await response.json()
      const transformedSubscriptions = data.map((subscription: any) => ({
        ...subscription,
        startDate: formatArrayDate(subscription.startDate),
        endDate: formatArrayDate(subscription.endDate),
        createdAt: formatArrayDateTime(subscription.createdAt),
        updatedAt: formatArrayDateTime(subscription.updatedAt),
      }))

      set({ subscriptions: transformedSubscriptions, isLoading: false })
    } catch (error: any) {
      console.error("Error fetching subscriptions:", error)
      set({ error: error.message, isLoading: false })
    }
  },

  getSubscriptionById: async (id: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions/${id}`)
      if (!response.ok) {
        throw new Error("Failed to fetch subscription")
      }
      const data = await response.json()

      const transformedData = {
        ...data,
        startDate: formatArrayDate(data.startDate),
        endDate: formatArrayDate(data.endDate),
        createdAt: formatArrayDateTime(data.createdAt),
        updatedAt: formatArrayDateTime(data.updatedAt),
      }

      set({ isLoading: false })
      return transformedData
    } catch (error: any) {
      console.error("Error fetching subscription:", error)
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  createSubscription: async (clientId: number, planId: number, startDate: string) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/subscriptions?clientId=${clientId}&planId=${planId}&startDate=${startDate}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        }
      )
      if (!response.ok) {
        throw new Error("Failed to create subscription")
      }
      const newSubscription = await response.json()

      const transformedSubscription = {
        ...newSubscription,
        startDate: formatArrayDate(newSubscription.startDate),
        endDate: formatArrayDate(newSubscription.endDate),
        createdAt: formatArrayDateTime(newSubscription.createdAt),
        updatedAt: formatArrayDateTime(newSubscription.updatedAt),
      }

      set((state) => ({
        subscriptions: [...state.subscriptions, transformedSubscription],
        isLoading: false,
      }))
      return transformedSubscription
    } catch (error: any) {
      console.error("Error creating subscription:", error)
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  updateSubscriptionStatus: async (id: number, status: SubscriptionStatus) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions/${id}/status?status=${status}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
      })
      if (!response.ok) {
        throw new Error("Failed to update subscription status")
      }

      const updatedSubscription = await response.json()
      const transformedSubscription = {
        ...updatedSubscription,
        startDate: formatArrayDate(updatedSubscription.startDate),
        endDate: formatArrayDate(updatedSubscription.endDate),
        createdAt: formatArrayDateTime(updatedSubscription.createdAt),
        updatedAt: formatArrayDateTime(updatedSubscription.updatedAt),
      }

      set((state) => ({
        subscriptions: state.subscriptions.map((s) =>
          s.id === id ? transformedSubscription : s
        ),
        isLoading: false,
      }))
      return transformedSubscription
    } catch (error: any) {
      console.error("Error updating subscription status:", error)
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  cancelSubscription: async (id: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions/${id}/cancel`, {
        method: "PUT",
      })
      if (!response.ok) {
        throw new Error("Failed to cancel subscription")
      }

      set((state) => ({
        subscriptions: state.subscriptions.map((s) =>
          s.id === id ? { ...s, status: SubscriptionStatus.CANCELLED } : s
        ),
        isLoading: false,
      }))
      return true
    } catch (error: any) {
      console.error("Error cancelling subscription:", error)
      set({ error: error.message, isLoading: false })
      return false
    }
  },

  getClientSubscriptionHistory: async (clientId: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions/client/${clientId}/history`)
      if (!response.ok) {
        throw new Error("Failed to fetch client subscription history")
      }
      const data = await response.json()

      const transformedData = data.map((subscription: any) => ({
        ...subscription,
        startDate: formatArrayDate(subscription.startDate),
        endDate: formatArrayDate(subscription.endDate),
        createdAt: formatArrayDateTime(subscription.createdAt),
        updatedAt: formatArrayDateTime(subscription.updatedAt),
      }))

      set({ isLoading: false })
      return transformedData
    } catch (error: any) {
      console.error("Error fetching client subscription history:", error)
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  getActiveSubscriptionsForClient: async (clientId: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/subscriptions/client/${clientId}/active`)
      if (!response.ok) {
        throw new Error("Failed to fetch active subscriptions for client")
      }
      const data = await response.json()

      const transformedData = data.map((subscription: any) => ({
        ...subscription,
        startDate: formatArrayDate(subscription.startDate),
        endDate: formatArrayDate(subscription.endDate),
        createdAt: formatArrayDateTime(subscription.createdAt),
        updatedAt: formatArrayDateTime(subscription.updatedAt),
      }))

      set({ isLoading: false })
      return transformedData
    } catch (error: any) {
      console.error("Error fetching active subscriptions for client:", error)
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },
}))