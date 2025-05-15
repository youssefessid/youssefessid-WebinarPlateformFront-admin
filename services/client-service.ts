import axios from "@/lib/axios"
import type { Client } from "@/types/client"


export const getClients = async (): Promise<Client[]> => {
  const response = await axios.get("/api/clients")
  return response.data
}


export const getClientById = async (id: string): Promise<Client> => {
  const response = await axios.get(`/api/clients/${id}`)
  return response.data
}


export const createClient = async (clientData: Partial<Client>): Promise<Client> => {
  const response = await axios.post("/api/clients", clientData)
  return response.data
}


export const createClientWithPlan = async (clientData: Partial<Client>, planId: string): Promise<Client> => {
  const response = await axios.post(`/api/clients/with-plan?planId=${planId}`, clientData)
  return response.data
}


export const updateClient = async (id: string, clientData: Partial<Client>): Promise<Client> => {
  const response = await axios.put(`/api/clients/${id}`, clientData)
  return response.data
}


export const deleteClient = async (id: string): Promise<void> => {
  await axios.delete(`/api/clients/${id}`)
}
