import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, parseISO, isValid } from "date-fns"
import { fr } from "date-fns/locale"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string | Date | null | undefined): string {
  if (!dateString) return "N/A"

  try {
    let date: Date

    if (typeof dateString === "string") {
      // Try to handle numeric timestamp strings (like "202558")
      if (/^\d+$/.test(dateString)) {
        // If it's all digits, try to parse it as a timestamp
        // First check if it's a Unix timestamp (seconds since epoch)
        if (dateString.length <= 10) {
          date = new Date(Number.parseInt(dateString) * 1000)
        } else {
          // Try to parse as milliseconds since epoch
          date = new Date(Number.parseInt(dateString))
        }
      } else {
        // Try to parse as ISO date string
        date = parseISO(dateString)
      }
    } else {
      date = dateString
    }

    // Check if the date is valid
    if (!isValid(date)) {
      return "Invalid date"
    }

    return format(date, "dd/MM/yyyy", { locale: fr })
  } catch (error) {
    console.error("Error formatting date:", error, dateString)
    return "Invalid date"
  }
}

export function formatDateTime(dateString: string | Date | null | undefined): string {
  if (!dateString) return "N/A"

  try {
    let date: Date

    if (typeof dateString === "string") {
      if (/^\d+$/.test(dateString)) {
        if (dateString.length <= 10) {
          date = new Date(Number.parseInt(dateString) * 1000)
        } else {
          date = new Date(Number.parseInt(dateString))
        }
      } else {
        date = parseISO(dateString)
      }
    } else {
      date = dateString
    }

    if (!isValid(date)) {
      return "Invalid date"
    }

    return format(date, "dd/MM/yyyy HH:mm", { locale: fr })
  } catch (error) {
    console.error("Error formatting date:", error, dateString)
    return "Invalid date"
  }
}
