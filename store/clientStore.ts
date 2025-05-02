import { create } from "zustand"
import type { Client } from "@/types/Client"

interface ClientState {
  clients: Client[]
  isLoading: boolean
  error: string | null
  fetchClients: () => Promise<void>
  getClientById: (id: number) => Promise<Client | undefined>
  createClient: (client: Partial<Client>) => Promise<Client | undefined>
  createClientWithPlan: (client: Partial<Client>, planId: number) => Promise<Client | undefined>
  updateClient: (id: number, client: Partial<Client>) => Promise<Client | undefined>
  deleteClient: (id: number) => Promise<boolean>
}

const API_BASE_URL = "https://22g4e9l7oa.execute-api.eu-west-1.amazonaws.com/dev"

export const useClientStore = create<ClientState>((set, get) => ({
  clients: [],
  isLoading: false,
  error: null,

  fetchClients: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/clients`)
      if (!response.ok) {
        throw new Error("Failed to fetch clients")
      }
      const data = await response.json()
      set({ clients: data, isLoading: false })
    } catch (error) {
      console.error("Error fetching clients:", error)
      set({ error: error.message, isLoading: false })
    }
  },

  getClientById: async (id: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/clients/${id}`)
      if (!response.ok) {
        throw new Error("Failed to fetch client")
      }
      const data = await response.json()
      set({ isLoading: false })
      return data
    } catch (error) {
      console.error("Error fetching client:", error)
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  createClient: async (client: Partial<Client>) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/clients`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(client),
      })
      if (!response.ok) {
        throw new Error("Failed to create client")
      }
      const newClient = await response.json()
      set((state) => ({
        clients: [...state.clients, newClient],
        isLoading: false,
      }))
      return newClient
    } catch (error) {
      console.error("Error creating client:", error)
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  createClientWithPlan: async (client: Partial<Client>, planId: number) => {
    set({ isLoading: true, error: null })
    try {
      // Use the specific endpoint for creating a client with a plan
      const response = await fetch(`${API_BASE_URL}/api/clients/with-plan?planId=${planId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(client),
      })

      if (!response.ok) {
        throw new Error("Failed to create client with plan")
      }

      const newClient = await response.json()
      set((state) => ({
        clients: [...state.clients, newClient],
        isLoading: false,
      }))

      return newClient
    } catch (error) {
      console.error("Error creating client with plan:", error)
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  updateClient: async (id: number, client: Partial<Client>) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/clients/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(client),
      })
      if (!response.ok) {
        throw new Error("Failed to update client")
      }
      const updatedClient = await response.json()
      set((state) => ({
        clients: state.clients.map((c) => (c.id === id ? updatedClient : c)),
        isLoading: false,
      }))
      return updatedClient
    } catch (error) {
      console.error("Error updating client:", error)
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  deleteClient: async (id: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/clients/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        throw new Error("Failed to delete client")
      }
      set((state) => ({
        clients: state.clients.filter((c) => c.id !== id),
        isLoading: false,
      }))
      return true
    } catch (error) {
      console.error("Error deleting client:", error)
      set({ error: error.message, isLoading: false })
      return false
    }
  },
}))
