import { create } from "zustand"
import type { Category } from "@/types"

interface CategoryState {
  categories: Category[]
  isLoading: boolean
  error: string | null
  fetchCategories: () => Promise<void>
  getCategoryById: (id: number) => Promise<Category | undefined>
  createCategory: (category: Category) => Promise<Category | undefined>
  updateCategory: (id: number, category: Category) => Promise<Category | undefined>
  deleteCategory: (id: number) => Promise<boolean>
}

const API_BASE_URL = "https://22g4e9l7oa.execute-api.eu-west-1.amazonaws.com/dev"


export const useCategoryStore = create<CategoryState>((set, get) => ({
  categories: [],
  isLoading: false,
  error: null,

  fetchCategories: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/categories`)
      if (!response.ok) {
        throw new Error("Failed to fetch categories")
      }
      const data = await response.json()
      set({ categories: data, isLoading: false })
    } catch (error) {
      set({ error: error.message, isLoading: false })
    }
  },

  getCategoryById: async (id: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/categories/${id}`)
      if (!response.ok) {
        throw new Error("Failed to fetch category")
      }
      const data = await response.json()
      set({ isLoading: false })
      return data
    } catch (error) {
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  createCategory: async (category: Category) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/categories`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(category),
      })
      if (!response.ok) {
        throw new Error("Failed to create category")
      }
      const newCategory = await response.json()
      set((state) => ({
        categories: [...state.categories, newCategory],
        isLoading: false,
      }))
      return newCategory
    } catch (error) {
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  updateCategory: async (id: number, category: Category) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/categories/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(category),
      })
      if (!response.ok) {
        throw new Error("Failed to update category")
      }
      const updatedCategory = await response.json()
      set((state) => ({
        categories: state.categories.map((c) => (c.id === id ? updatedCategory : c)),
        isLoading: false,
      }))
      return updatedCategory
    } catch (error) {
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  deleteCategory: async (id: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/categories/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        throw new Error("Failed to delete category")
      }
      const result = await response.json()
      if (result.deleted) {
        set((state) => ({
          categories: state.categories.filter((c) => c.id !== id),
          isLoading: false,
        }))
        return true
      }
      return false
    } catch (error) {
      set({ error: error.message, isLoading: false })
      return false
    }
  },
}))
