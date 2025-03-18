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
// const mockCountries: Country[] = [{ code: 'FR', name: 'France' }, { code: 'US', name: 'United States' }];
// const mockIndustries: Industry[] = [{ id: 1, name: 'Technology' }, { id: 2, name: 'Finance' }];
// const mockCompanySizes: CompanySize[] = [{ id: 1, name: 'Small' }, { id: 2, name: 'Large' }];

interface DataContextType {
  countries: Country[]
  industries: Industry[]
  companySizes: CompanySize[]
  isLoading: boolean
  error: string | null
  refreshData: () => Promise<void>
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: ReactNode }) {
  const [countries, setCountries] = useState<Country[]>([])
  const [industries, setIndustries] = useState<Industry[]>([])
  const [companySizes, setCompanySizes] = useState<CompanySize[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Update the loadData function to better handle errors
  const loadData = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Load countries first with better error handling
      let countriesData: Country[] = []
      try {
        countriesData = await getCountries()
      } catch (err) {
        console.error("Error loading countries:", err)
        // Use mock countries as fallback
        countriesData = mockCountries
      }

      // Then load other data
      const [industriesData, companySizesData] = await Promise.all([getIndustries(), getCompanySizes()])

      setCountries(countriesData)
      setIndustries(industriesData)
      setCompanySizes(companySizesData)
    } catch (err) {
      console.error("Error loading data:", err)
      setError("Une erreur est survenue lors du chargement des données. Les données de secours sont utilisées.")

      // Set fallback data even when there's an error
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
  if (context === undefined) {
    throw new Error("useData doit être utilisé à l'intérieur d'un DataProvider")
  }
  return context
}

