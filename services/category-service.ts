import axios from "@/lib/axios"
import type { Category } from "@/types/category"
import type { Subcategory } from "@/types/subcategory"

export const getCategories = async (): Promise<Category[]> => {
  const response = await axios.get("/api/categories")
  return response.data
}

export const getCategoryById = async (id: number): Promise<Category> => {
  const response = await axios.get(`/api/categories/${id}`)
  return response.data
}

export const getSubcategoriesByCategoryId = async (categoryId: number): Promise<Subcategory[]> => {
  const response = await axios.get(`/api/categories/${categoryId}/subcategories`)
  return response.data
}

export const createCategory = async (categoryData: Partial<Category>): Promise<Category> => {
  const response = await axios.post("/api/categories", categoryData)
  return response.data
}

export const updateCategory = async (id: number, categoryData: Partial<Category>): Promise<Category> => {
  const response = await axios.put(`/api/categories/${id}`, categoryData)
  return response.data
}

export const deleteCategory = async (id: number): Promise<void> => {
  await axios.delete(`/api/categories/${id}`)
}
