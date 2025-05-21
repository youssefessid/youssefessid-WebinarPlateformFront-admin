import type { WebinarStatus } from "./webinar-status"

export interface Webinar {
  id: number
  title: string
  description: string
  scheduledDateTime: string
  durationMinutes: number
  registrationLink: string
  categoryId: number
  categoryName: string
  subcategoryNames: string[]
  thumbnailImageUrl: string
  replayAvailable: boolean
  tagNames: string[]
  clientId: number
  clientName: string
  formIds: number[]
  speakerId: number
  speakerName: string
  moderatorId: number
  moderatorName: string
  webinarStatus: WebinarStatus
}

export interface WebinarResponse {
  content: Webinar[]
  totalElements: number
  totalPages: number
  size: number
  number: number
  first: boolean
  last: boolean
  empty: boolean
}
