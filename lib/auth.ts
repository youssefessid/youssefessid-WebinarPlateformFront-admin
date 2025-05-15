import { jwtDecode } from "jwt-decode"
import { type User, Role } from "@/types/user"

export const setAuthTokens = (accessToken: string, refreshToken: string) => {
  localStorage.setItem("token", accessToken)
  localStorage.setItem("refreshToken", refreshToken)
}

export const getAuthTokens = () => {
  const token = localStorage.getItem("token")
  const refreshToken = localStorage.getItem("refreshToken")
  return { token, refreshToken }
}

export const clearAuthTokens = () => {
  localStorage.removeItem("token")
  localStorage.removeItem("refreshToken")
  localStorage.removeItem("user")
}

export const isAuthenticated = () => {
  const { token } = getAuthTokens()
  if (!token) return false

  try {
    const decoded: any = jwtDecode(token)
    const currentTime = Date.now() / 1000
    return decoded.exp > currentTime
  } catch (error) {
    return false
  }
}

export const getUserFromToken = (): User | null => {
  const { token } = getAuthTokens()
  if (!token) return null

  try {
    const decoded: any = jwtDecode(token)

    const user: User = {
      id: decoded.id || "",
      firstName: decoded.firstName || "",
      lastName: decoded.lastName || "",
      email: decoded.sub || "",
      role: decoded.role || Role.Participant,
      clientId: decoded.clientId || null,
    }

    return user
  } catch (error) {
    return null
  }
}

export const storeUserData = (user: User) => {
  localStorage.setItem("user", JSON.stringify(user))
}

export const getUserData = (): User | null => {
  const userData = localStorage.getItem("user")
  if (!userData) return null

  try {
    return JSON.parse(userData) as User
  } catch (error) {
    return null
  }
}

export const getStoredUser = getUserData
