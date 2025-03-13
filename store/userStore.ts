import { create } from "zustand"
import { persist, createJSONStorage } from "zustand/middleware"

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  country: string
  phone: string
  companyName: string
  industry: string
  companySize: string
  jobTitle: string
  plans: string[]
  createdAt: string
}

interface UserStore {
  users: User[]
  addUser: (user: Omit<User, "id" | "createdAt">) => User
  updateUser: (updatedUser: User) => void
  deleteUser: (userId: string) => void
  getUsers: () => User[]
  getUserByEmail: (email: string) => User | undefined
}

export const useUserStore = create<UserStore>()(
  persist(
    (set, get) => ({
      users: [
        {
          id: "1",
          firstName: "Ines",
          lastName: "Boukhris",
          email: "inesboukhris@gmail.com",
          country: "TN",
          phone: "+21655555222",
          companyName: "Tech Co",
          industry: "tech",
          companySize: "11-50",
          jobTitle: "Développeur",
          plans: ["basic"],
          createdAt: "2023-10-15T14:30:00Z",
        },
        {
          id: "2",
          firstName: "Youssef",
          lastName: "Essid",
          email: "youssef.essid@gmail.com",
          country: "TN",
          phone: "+21677799966",
          companyName: "Finance Inc",
          industry: "finance",
          companySize: "51-200",
          jobTitle: "Analyste",
          plans: ["premium"],
          createdAt: "2023-11-20T09:15:00Z",
        },
      ],
      addUser: (user) => {
        const newUser = {
          ...user,
          id: `user-${Date.now()}`,
          createdAt: new Date().toISOString(),
        }
        set((state) => ({ users: [...state.users, newUser] }))
        return newUser
      },
      updateUser: (updatedUser) =>
        set((state) => ({
          users: state.users.map((user) => (user.id === updatedUser.id ? updatedUser : user)),
        })),
      deleteUser: (userId) =>
        set((state) => ({
          users: state.users.filter((user) => user.id !== userId),
        })),
      getUsers: () => get().users,
      getUserByEmail: (email) => {
        const normalizedEmail = email.toLowerCase().trim()
        return get().users.find((user) => user.email.toLowerCase().trim() === normalizedEmail)
      },
    }),
    {
      name: "user-storage",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ users: state.users }),
    },
  ),
)

