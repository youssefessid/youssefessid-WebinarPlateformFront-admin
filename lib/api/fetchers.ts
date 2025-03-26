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

// Modifier la fonction getCountries pour améliorer la gestion des erreurs et utiliser les données mockées de manière plus fiable

export async function getCountries(): Promise<Country[]> {
  try {
    console.log("Attempting to fetch countries from API...")

    // Ajouter un timeout pour éviter que la requête ne reste bloquée trop longtemps
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000) // 5 secondes de timeout

    const response = await fetch(API_ENDPOINTS.COUNTRIES, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      signal: controller.signal,
      next: { revalidate: 3600 }, // Cache for 1 hour
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    console.log("Successfully fetched countries from API")

    // Process the API response to ensure consistent flag format
    return data.map((country: any) => ({
      code: country.cca2,
      name: country.name.common,
      flag: country.flag || "🌍", // Use the emoji flag directly
      prefix: country.idd?.root
        ? country.idd.suffixes?.[0]
          ? `${country.idd.root}${country.idd.suffixes[0]}`
          : country.idd.root
        : "",
    }))
  } catch (error) {
    console.error("Failed to fetch countries from API, using mock data:", error)
    console.log("Using mock data for countries")
    // Ensure mock data has consistent flag format
    return mockCountries
  }
}

export async function getIndustries(): Promise<Industry[]> {
  return mockIndustries
}

export async function getCompanySizes(): Promise<CompanySize[]> {
  return mockCompanySizes
}

