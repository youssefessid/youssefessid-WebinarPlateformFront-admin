export enum Role {
  ADMIN = "ADMIN",
  Client = "Client",
  Participant = "Participant",
}

export interface User {
  id: string
  firstName: string
  lastName: string
  email: string
  role: Role
  clientId?: string | null
  client?: any
}
