import { create } from "zustand"

// Define Tag type
export interface Tag {
  id: number
  name: string
}

interface TagState {
  tags: Tag[]
  isLoading: boolean
  error: string | null
  fetchTags: () => Promise<void>
  getTagById: (id: number) => Promise<Tag | undefined>
  createTag: (tag: { name: string }) => Promise<Tag | undefined>
  updateTag: (id: number, tag: { name: string }) => Promise<Tag | undefined>
  deleteTag: (id: number) => Promise<boolean>
}

const API_BASE_URL = "https://22g4e9l7oa.execute-api.eu-west-1.amazonaws.com/dev"

export const useTagStore = create<TagState>((set, get) => ({
  tags: [],
  isLoading: false,
  error: null,

  fetchTags: async () => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/tags`)
      if (!response.ok) {
        throw new Error("Failed to fetch tags")
      }
      const data = await response.json()
      set({ tags: data, isLoading: false })
    } catch (error) {
      set({ error: error.message, isLoading: false })
    }
  },

  getTagById: async (id: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/tags/${id}`)
      if (!response.ok) {
        throw new Error("Failed to fetch tag")
      }
      const data = await response.json()
      set({ isLoading: false })
      return data
    } catch (error) {
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  createTag: async (tag: { name: string }) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/tags`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(tag),
      })
      if (!response.ok) {
        throw new Error("Failed to create tag")
      }
      const newTag = await response.json()
      set((state) => ({
        tags: [...state.tags, newTag],
        isLoading: false,
      }))
      return newTag
    } catch (error) {
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  updateTag: async (id: number, tag: { name: string }) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/tags/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(tag),
      })
      if (!response.ok) {
        throw new Error("Failed to update tag")
      }
      const updatedTag = await response.json()
      set((state) => ({
        tags: state.tags.map((t) => (t.id === id ? updatedTag : t)),
        isLoading: false,
      }))
      return updatedTag
    } catch (error) {
      set({ error: error.message, isLoading: false })
      return undefined
    }
  },

  deleteTag: async (id: number) => {
    set({ isLoading: true, error: null })
    try {
      const response = await fetch(`${API_BASE_URL}/api/tags/${id}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        throw new Error("Failed to delete tag")
      }
      const result = await response.json()
      if (result.deleted) {
        set((state) => ({
          tags: state.tags.filter((t) => t.id !== id),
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
