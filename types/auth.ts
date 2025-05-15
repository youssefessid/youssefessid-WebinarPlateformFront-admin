export interface AuthRequest {
  email: string
  password: string
}

export interface AuthResponse {
  access_token: string
  refresh_token: string
}

export interface RegisterRequest {
  firstName: string
  lastName: string
  email: string
  password: string
  role?: string
  clientId?: string | null
}
