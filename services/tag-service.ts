import axios from "@/lib/axios"
import type { Tag } from "@/types/tag"


export const getTags = async (): Promise<Tag[]> => {
  const response = await axios.get("/api/tags")
  return response.data
}

export const getTagById = async (id: string): Promise<Tag> => {
  const response = await axios.get(`/api/tags/${id}`)
  return response.data
}


export const createTag = async (tagData: Partial<Tag>): Promise<Tag> => {
  const response = await axios.post("/api/tags", tagData)
  return response.data
}


export const updateTag = async (id: string, tagData: Partial<Tag>): Promise<Tag> => {
  const response = await axios.put(`/api/tags/${id}`, tagData)
  return response.data
}


export const deleteTag = async (id: string): Promise<void> => {
  await axios.delete(`/api/tags/${id}`)
}
