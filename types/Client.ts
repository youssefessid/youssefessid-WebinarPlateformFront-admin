import { Subscription, SubscriptionStatus } from "./Subscription"

export interface Client {
  id: number
  name: string
  description?: string
  industry?: string
  websiteUrl?: string
  logoUrl?: string
  subscriptions?: Subscription[]
  teamMembers?: User[]
  webinars?: Webinar[]
}

export interface User {
  id: number
  username: string
  email: string
  firstName?: string
  lastName?: string
  clientId: number
}

export interface Webinar {
  id: number
  title: string
  description?: string
  scheduledDate: string
  clientId: number
}