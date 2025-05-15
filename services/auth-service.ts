import axios from "@/lib/axios"
import type { AuthResponse } from "@/types/auth"

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const response = await axios.post("/api/v1/auth/authenticate", { email, password })
  return response.data
}

export const register = async (userData: any): Promise<AuthResponse> => {
  const response = await axios.post("/api/v1/auth/register", userData)
  return response.data
}

export const logout = async (): Promise<void> => {
  await axios.post("/api/v1/auth/logout")

  localStorage.removeItem("token")
  localStorage.removeItem("refreshToken")
  localStorage.removeItem("user")
}

export const refreshToken = async (): Promise<AuthResponse> => {
  const response = await axios.post("/api/v1/auth/refresh-token")
  return response.data
}

export const getCurrentUser = async () => {
  try {

    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      return JSON.parse(storedUser)
    }

  
    const response = await axios.get("/api/v1/users/{user.id}")
    return response.data
  } catch (error) {
    console.error("Error getting current user:", error)
    return null
  }
}
