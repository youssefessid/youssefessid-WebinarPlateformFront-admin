import { API_ENDPOINTS } from "./endpoints"
import { API_CONFIG } from "./config"
import { mockCountries, mockIndustries, mockCompanySizes } from "./mock-data"

export interface Country {
  code: string
  name: string
  flag: string
  prefix: string
}

export interface Industry {
  value: string
  label: string
}

export interface CompanySize {
  value: string
  label: string
}

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function fetchWithRetry<T>(
  url: string,
  retries = API_CONFIG.MAX_RETRIES,
  timeout = API_CONFIG.API_TIMEOUT,
): Promise<T> {
  try {
    console.log(`Fetching data from ${url}`)
    const controller = new AbortController()
    const id = setTimeout(() => controller.abort(), timeout)

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json",
        "Cache-Control": "no-cache",
      },
      cache: "no-store",
      signal: controller.signal,
    })

    clearTimeout(id)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    console.log(`Successfully fetched data from ${url}`)
    return data
  } catch (error) {
    console.error(`Error fetching data from ${url}:`, error)
    if (retries > 0) {
      console.log(`Retrying fetch for ${url}. Attempts left: ${retries}`)
      await delay(API_CONFIG.RETRY_DELAY)
      return fetchWithRetry(url, retries - 1, timeout)
    } else {
      // Instead of throwing, return a rejected promise that can be caught
      return Promise.reject(error instanceof Error ? error : new Error(String(error)));
    }
  }
}


export async function getCountries(): Promise<Country[]> {
  try {
    console.log("Attempting to fetch countries from API...")

    // Add a timeout to the fetch request
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 second timeout

    const data = await fetch(API_ENDPOINTS.COUNTRIES, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "Cache-Control": "no-cache",
      },
    }).then((response) => {
      clearTimeout(timeoutId)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      return response.json()
    })

    console.log("Successfully fetched countries from API")
    return data.map((country) => ({
      code: country.cca2,
      name: country.name.common,
      flag: country.flags?.svg || "",
      prefix: (country.idd?.root || "") + (country.idd?.suffixes?.[0] || ""),
    }))
  } catch (error) {
    console.error("Failed to fetch countries from API, using mock data:", error)
    // Return mock data without throwing an error
    return mockCountries
  }
}

export async function getIndustries(): Promise<Industry[]> {
  console.log("Fetching industries (mock data)")
  await delay(500) // Simulate API delay
  return mockIndustries
}

export async function getCompanySizes(): Promise<CompanySize[]> {
  console.log("Fetching company sizes (mock data)")
  await delay(500) // Simulate API delay
  return mockCompanySizes
}

