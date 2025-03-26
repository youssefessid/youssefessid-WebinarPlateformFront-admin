import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

// Update the Client interface to include the expanded role options
export interface Client {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  jobTitle: string
  enterpriseId: string
  role: "administrator" | "webinar_organizer" | "speaker" | "moderator"
  createdAt: string
}

interface ClientStore {
  clients: Client[]
  addClient: (client: Omit<Client, "id" | "createdAt">) => Client
  updateClient: (updatedClient: Client) => void
  deleteClient: (clientId: string) => void
  getClients: () => Client[]
  getClientsByEnterpriseId: (enterpriseId: string) => Client[]
  getClientByEmail: (email: string) => Client | undefined
}

export const useClientStore = create<ClientStore>()(
  persist(
    (set, get) => ({
      // Update the sample data with the new role options
      clients: [
        {
          id: "1",
          firstName: "Ines",
          lastName: "Boukhris",
          email: "inesboukhris@gmail.com",
          phone: "+216555555222",
          jobTitle: "Développeur",
          enterpriseId: "1", // Tech Co
          role: "administrator",
          createdAt: "2023-10-15T14:30:00Z",
        },
        {
          id: "2",
          firstName: "Youssef",
          lastName: "Essid",
          email: "youssef.essid@gmail.com",
          phone: "+21677799966",
          jobTitle: "Analyste",
          enterpriseId: "2", // Finance Inc
          role: "webinar_organizer",
          createdAt: "2023-11-20T09:15:00Z",
        },
      ],
      addClient: (client) => {
        const newClient = {
          ...client,
          id: `client-${Date.now()}`,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ clients: [...state.clients, newClient] }))
        return newClient
      },
      updateClient: (updatedClient) =>
        set((state) => ({
          clients: state.clients.map((membreClient) =>
            membreClient.id === updatedClient.id ? updatedClient : membreClient,
          ),
        })),
      deleteClient: (clientId) =>
        set((state) => ({
          clients: state.clients.filter((membreClient) => membreClient.id !== clientId),
        })),
      getClients: () => get().clients,
      getClientsByEnterpriseId: (enterpriseId) => {
        return get().clients.filter((membreClient) => membreClient.enterpriseId === enterpriseId)
      },
      getClientByEmail: (email) => {
        const normalizedEmail = email.toLowerCase().trim()
        return get().clients.find((membreClient) => membreClient.email.toLowerCase().trim() === normalizedEmail)
      },
    }),
    {
      name: "client-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ clients: state.clients }),
    },
  ),
)

