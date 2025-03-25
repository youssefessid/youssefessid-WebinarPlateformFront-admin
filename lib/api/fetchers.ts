import { API_ENDPOINTS } from "./endpoints"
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

export async function getCountries(): Promise<Country[]> {
  try {
    console.log("Attempting to fetch countries from API...")
    const response = await fetch(API_ENDPOINTS.COUNTRIES, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      next: { revalidate: 3600 }, // Cache for 1 hour
    })

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    console.log("Successfully fetched countries from API")
    return data.map((country: any) => ({
      code: country.cca2.toLowerCase(),
      name: country.name.common,
      flag: country.flags.svg,
      prefix: country.idd.root + (country.idd.suffixes?.[0] || ""),
    }))
  } catch (error) {
    console.error("Failed to fetch countries from API, using mock data:", error)
    return mockCountries.map((country) => ({
      ...country,
      code: country.code.toLowerCase(),
    }))
  }
}

export async function getIndustries(): Promise<Industry[]> {
  return mockIndustries
}

export async function getCompanySizes(): Promise<CompanySize[]> {
  return mockCompanySizes
}

