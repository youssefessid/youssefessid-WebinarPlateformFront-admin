"use client"

import { createContext, useContext, useState, useEffect, type ReactNode, useCallback } from "react"
import {
  getCountries,
  getIndustries,
  getCompanySizes,
  type Country,
  type Industry,
  type CompanySize,
} from "@/lib/api/fetchers"
import { mockCountries, mockIndustries, mockCompanySizes } from "@/lib/api/mock-data"

// Mock data for fallback
// const mockCountries = [{ code: 'US', name: 'United States', flag: '🇺🇸' }];
// const mockIndustries = [{ id: 1, name: 'Technology' }];
// const mockCompanySizes = [{ id: 1, name: '1-10' }];

interface DataContextType {
  countries: Country[]
  industries: Industry[]
  companySizes: CompanySize[]
  isLoading: boolean
  error: string | null
  refreshData: () => Promise<void>
}

// Créer une valeur par défaut pour le contexte
const defaultContextValue: DataContextType = {
  countries: [],
  industries: [],
  companySizes: [],
  isLoading: true,
  error: null,
  refreshData: async () => {},
}

const DataContext = createContext<DataContextType>(defaultContextValue)

export function DataProvider({ children }: { children: ReactNode }) {
  const [countries, setCountries] = useState<Country[]>([])
  const [industries, setIndustries] = useState<Industry[]>([])
  const [companySizes, setCompanySizes] = useState<CompanySize[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadData = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Fetch data in parallel with individual error handling
      const [countriesData, industriesData, companySizesData] = await Promise.allSettled([
        getCountries(),
        getIndustries(),
        getCompanySizes(),
      ])

      // Process countries data
      if (countriesData.status === "fulfilled") {
        // Ensure all countries have a flag
        const processedCountries = countriesData.value.map((country) => ({
          ...country,
          flag: country.flag || "🌍",
        }))
        setCountries(processedCountries)
      } else {
        console.error("Error loading countries:", countriesData.reason)
        setCountries(mockCountries)
      }

      // Process industries data
      if (industriesData.status === "fulfilled") {
        setIndustries(industriesData.value)
      } else {
        console.error("Error loading industries:", industriesData.reason)
        setIndustries(mockIndustries)
      }

      // Process company sizes data
      if (companySizesData.status === "fulfilled") {
        setCompanySizes(companySizesData.value)
      } else {
        console.error("Error loading company sizes:", companySizesData.reason)
        setCompanySizes(mockCompanySizes)
      }
    } catch (err) {
      console.error("Error loading data:", err)
      // Gestion silencieuse en production
      setError("Une erreur est survenue lors du chargement des données. Les données de secours sont utilisées.")

      // Ensure we have fallback data
      setCountries(mockCountries)
      setIndustries(mockIndustries)
      setCompanySizes(mockCompanySizes)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const refreshData = useCallback(async () => {
    await loadData()
  }, [loadData])

  useEffect(() => {
    loadData()
  }, [loadData])

  const contextValue = {
    countries,
    industries,
    companySizes,
    isLoading,
    error,
    refreshData,
  }

  return <DataContext.Provider value={contextValue}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  // Ne plus lancer d'erreur si le contexte n'est pas disponible
  return context
}

