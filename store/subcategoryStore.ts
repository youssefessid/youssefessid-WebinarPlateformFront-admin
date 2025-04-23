import { create } from "zustand"
import type { Subcategory } from "@/types"

interface SubcategoryState {
  subcategories: Subcategory[]
  isLoading: boolean
  error: string | null
  fetchSubcategories: () => Promise<void>
  getSubcategoryById: (id: number) => Promise<Subcategory | undefined>
  createSubcategory: (categoryId: number, subcategory: Subcategory) => Promise<Subcategory | undefined>
  updateSubcategory: (id: number, subcategory: Subcategory) => Promise<Subcategory | undefined>
  deleteSubcategory: (id: number) => Promise<boolean>
  getSubcategoriesByCategoryId: (categoryId: number) => Promise<Subcategory[]>
}

const API_BASE_URL = "https://i9ahgy32kl.execute-api.eu-west-1.amazonaws.com/dev"

export const useSubcategoryStore = create<SubcategoryState>((set, get) => ({
  subcategories: [],
  isLoading: false,
  error: null,

  fetchSubcategories: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/subcategories`)
      if (!response.ok) {
        throw new Error("Failed to fetch subcategories")
      }
      const data = await response.json()
      set({ subcategories: data, isLoading: false })
    } catch (error) {
      console.error("Error fetching subcategories:", error)
      set({ error: error.message, isLoading: false })
    }
  },

  getSubcategoryById: async (id: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/subcategories/${id}`)
      if (!response.ok) {
        throw new Error("Failed to fetch subcategory")
      }
      const data = await response.json()
      set({ isLoading: false })
      return data
    } catch (error) {
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  createSubcategory: async (categoryId: number, subcategory: Subcategory) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/subcategories/category/${categoryId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(subcategory),
      })
      if (!response.ok) {
        throw new Error("Failed to create subcategory")
      }
      const newSubcategory = await response.json()
      set((state) => ({
        subcategories: [...state.subcategories, newSubcategory],
        isLoading: false,
      }))
      return newSubcategory
    } catch (error) {
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  updateSubcategory: async (id: number, subcategory: Subcategory) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/subcategories/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(subcategory),
      })
      if (!response.ok) {
        throw new Error("Failed to update subcategory")
      }
      const updatedSubcategory = await response.json()
      set((state) => ({
        subcategories: state.subcategories.map((s) => (s.id === id ? updatedSubcategory : s)),
        isLoading: false,
      }))
      return updatedSubcategory
    } catch (error) {
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  deleteSubcategory: async (id: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/subcategories/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        throw new Error("Failed to delete subcategory")
      }
      set((state) => ({
        subcategories: state.subcategories.filter((s) => s.id !== id),
        isLoading: false,
      }))
      return true
    } catch (error) {
      set({ error: error.message, isLoading: false })
      return false
    }
  },

  getSubcategoriesByCategoryId: async (categoryId: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/categories/${categoryId}/subcategories`)
      if (!response.ok) {
        throw new Error("Failed to fetch subcategories")
      }
      const data = await response.json()
      set({ isLoading: false })
      return data
    } catch (error) {
      set({ error: error.message, isLoading: false })
      return []
    }
  },
}))
