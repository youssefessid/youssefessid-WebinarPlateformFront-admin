import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

export interface Enterprise {
  id: string
  name: string
  industry: string
  size: string
  contactEmail: string
  contactPhone: string
  country: string
  address: string
  plans: string[]
  createdAt: string
}

interface EnterpriseStore {
  enterprises: Enterprise[]
  addEnterprise: (enterprise: Omit<Enterprise, "id" | "createdAt">) => Enterprise
  updateEnterprise: (updatedEnterprise: Enterprise) => void
  deleteEnterprise: (enterpriseId: string) => void
  getEnterprises: () => Enterprise[]
  getEnterpriseByEmail: (email: string) => Enterprise | undefined
}

export const useEnterpriseStore = create<EnterpriseStore>()(
  persist(
    (set, get) => ({
      enterprises: [
        {
          id: "1",
          name: "Tech Co",
          industry: "tech",
          size: "11-50",
          contactEmail: "contact@techco.com",
          contactPhone: "+21655555222",
          country: "TN",
          address: "123 Tech Street, Tunis",
          plans: ["basic"],
          createdAt: "2023-10-15T14:30:00Z",
        },
        {
          id: "2",
          name: "Finance Inc",
          industry: "finance",
          size: "51-200",
          contactEmail: "info@financeinc.com",
          contactPhone: "+21677799966",
          country: "TN",
          address: "456 Finance Avenue, Tunis",
          plans: ["premium"],
          createdAt: "2023-11-20T09:15:00Z",
        },
      ],
      addEnterprise: (enterprise) => {
        const newEnterprise = {
          ...enterprise,
          id: `enterprise-${Date.now()}`,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ enterprises: [...state.enterprises, newEnterprise] }))
        return newEnterprise
      },
      updateEnterprise: (updatedEnterprise) =>
        set((state) => ({
          enterprises: state.enterprises.map((enterprise) =>
            enterprise.id === updatedEnterprise.id ? updatedEnterprise : enterprise,
          ),
        })),
      deleteEnterprise: (enterpriseId) =>
        set((state) => ({
          enterprises: state.enterprises.filter((enterprise) => enterprise.id !== enterpriseId),
        })),
      getEnterprises: () => get().enterprises,
      getEnterpriseByEmail: (email) => {
        const normalizedEmail = email.toLowerCase().trim()
        return get().enterprises.find((enterprise) => enterprise.contactEmail.toLowerCase().trim() === normalizedEmail)
      },
    }),
    {
      name: "enterprise-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ enterprises: state.enterprises }),
    },
  ),
)

