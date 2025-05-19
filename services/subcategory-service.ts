import axios from "@/lib/axios"
import type { Subcategory } from "@/types/subcategory"

const API_URL = process.env.NEXT_PUBLIC_API_URL || ""

export async function getSubcategories(): Promise<Subcategory[]> {
  const response = await axios.get(`${API_URL}/api/subcategories`)
  return response.data
}

export async function getSubcategoryById(id: number): Promise<Subcategory> {
  const response = await axios.get(`${API_URL}/api/subcategories/${id}`)
  return response.data
}

export async function createSubcategory(categoryId: number, subcategory: Partial<Subcategory>): Promise<Subcategory> {
  const response = await axios.post(`${API_URL}/api/subcategories/category/${categoryId}`, {
    name: subcategory.name,
  })
  return response.data
}

export async function deleteSubcategory(id: number): Promise<void> {
  await axios.delete(`${API_URL}/api/subcategories/${id}`)
}
