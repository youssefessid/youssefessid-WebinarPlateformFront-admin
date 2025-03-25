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

// Create a cache for data to avoid refetching
const dataCache = {
  countries: [] as Country[],
  industries: [] as Industry[],
  companySizes: [] as CompanySize[],
  lastFetched: 0,
}

// Cache expiration time (30 minutes)
const CACHE_EXPIRATION = 30 * 60 * 1000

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
      // Fetch data in parallel
      const [countriesData, industriesData, companySizesData] = await Promise.all([
        getCountries(),
        getIndustries(),
        getCompanySizes(),
      ])

      // Update state
      setCountries(countriesData)
      setIndustries(industriesData)
      setCompanySizes(companySizesData)
    } catch (err) {
      // Gestion silencieuse en production
      setError("Une erreur est survenue lors du chargement des données. Les données de secours sont utilisées.")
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

