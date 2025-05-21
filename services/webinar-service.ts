import axios from "@/lib/axios"
import type { WebinarStatus } from "@/types/webinar-status"

const BASE_URL = "/api/webinars"

export const getWebinars = async (page = 0, size = 10) => {
  try {
    const response = await axios.get(`${BASE_URL}?page=${page}&size=${size}`)
    return response.data
  } catch (error) {
    console.error("Error fetching webinars:", error)
    throw error
  }
}

export const getWebinarById = async (id: number) => {
  try {
    const response = await axios.get(`${BASE_URL}/${id}`)
    return response.data
  } catch (error) {
    console.error(`Error fetching webinar with ID ${id}:`, error)
    throw error
  }
}

export const updateWebinarStatus = async (id: number, status: WebinarStatus) => {
  try {
    const response = await axios.put(`${BASE_URL}/${id}/status?status=${status}`)
    return response.data
  } catch (error) {
    console.error(`Error updating webinar status:`, error)
    throw error
  }
}


export const searchWebinarsByTitle = async (keyword: string) => {
  try {
    const response = await axios.get(`${BASE_URL}/search?keyword=${encodeURIComponent(keyword)}`)
    return response.data
  } catch (error) {
    console.error(`Error searching webinars:`, error)
    throw error
  }
}


