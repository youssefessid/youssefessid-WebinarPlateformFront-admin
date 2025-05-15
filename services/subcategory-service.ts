import axios from "@/lib/axios"
import type { Subcategory } from "@/types/subcategory"


export const getSubcategories = async (): Promise<Subcategory[]> => {
  const response = await axios.get("/api/subcategories")
  return response.data
}


export const getSubcategoryById = async (id: string): Promise<Subcategory> => {
  const response = await axios.get(`/api/subcategories/${id}`)
  return response.data
}


export const createSubcategory = async (
  categoryId: string,
  subcategoryData: Partial<Subcategory>,
): Promise<Subcategory> => {
  const response = await axios.post(`/api/subcategories/category/${categoryId}`, subcategoryData)
  return response.data
}


export const updateSubcategory = async (id: string, subcategoryData: Partial<Subcategory>): Promise<Subcategory> => {
  const response = await axios.put(`/api/subcategories/${id}`, subcategoryData)
  return response.data
}


export const deleteSubcategory = async (id: string): Promise<void> => {
  await axios.delete(`/api/subcategories/${id}`)
}
