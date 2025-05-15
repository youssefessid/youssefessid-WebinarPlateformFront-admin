import axios from "@/lib/axios"
import type { User } from "@/types/user"


export const getUsers = async (): Promise<User[]> => {
  const response = await axios.get("/api/v1/users")
  return response.data
}


export const getUserById = async (id: string): Promise<User> => {
  const response = await axios.get(`/api/v1/users/${id}`)
  return response.data
}


export const getUsersByRole = async (role: string): Promise<User[]> => {
  const response = await axios.get(`/api/v1/users/role/${role}`)
  return response.data
}


export const getUsersByClientId = async (clientId: string): Promise<User[]> => {
  const response = await axios.get(`/api/v1/users/client/${clientId}`)
  return response.data
}


export const createAdminUser = async (userData: Partial<User>): Promise<User> => {
  const response = await axios.post("/api/v1/users/admin", userData)
  return response.data
}


export const createClientUser = async (userData: Partial<User>): Promise<User> => {
  try {
    console.log("Sending userData:", userData)
    const response = await axios.post("/api/v1/users/client", userData)
    return response.data
  } catch (error: any) {
    console.error("Error creating client user:", error.response?.data || error.message)
    throw new Error(error.response?.data?.message || "Failed to create client user")
  }
}


export const createParticipantUser = async (userData: Partial<User>): Promise<User> => {
  const response = await axios.post("/api/v1/users/participant", userData)
  return response.data
}


export const updateUser = async (id: string, userData: Partial<User>): Promise<User> => {
  try {
    console.log("Updating user ID:", id, "with data:", userData)
    const response = await axios.put(`/api/v1/users/${id}`, userData)
    return response.data
  } catch (error: any) {
    console.error("Error updating user:", error.response?.data || error.message)
    throw new Error(error.response?.data?.message || "Failed to update user")
  }
}


export const deleteUser = async (id: string): Promise<void> => {
  await axios.delete(`/api/v1/users/${id}`)
}


export const changePassword = async (passwordData: {
  currentPassword: string
  newPassword: string
  confirmationPassword: string
}): Promise<void> => {
  await axios.patch("/api/v1/users/changePassword", passwordData)
}
