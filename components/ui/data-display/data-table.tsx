"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ArrowUpDown, Search, X } from "lucide-react"
import { useState, useEffect, type ReactNode } from "react"

interface Column<T> {
  key: string
  header: ReactNode
  cell: (item: T) => ReactNode
  enableSorting?: boolean
  enableFiltering?: boolean
  // Ajouter cette propriété pour permettre un filtrage personnalisé
  filterValue?: (item: T) => string
}

interface DataTableProps<T> {
  data: T[]
  columns: Column<T>[]
  keyExtractor: (item: T) => string
  emptyMessage?: string
  className?: string
  onSort?: (key: string, direction: "ascending" | "descending") => void
  onFilter?: (key: string, value: string) => void
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  emptyMessage = "No data found",
  className = "",
  onSort,
  onFilter,
}: DataTableProps<T>) {
  const [sortColumn, setSortColumn] = useState<string | null>(null)
  const [sortDirection, setSortDirection] = useState<"ascending" | "descending">("ascending")
  const [filters, setFilters] = useState<Record<string, string>>({})
  const [filteredData, setFilteredData] = useState<T[]>(data)

  // Update filtered data when data or filters change
  useEffect(() => {
    let result = [...data]

    // Apply all filters
    Object.entries(filters).forEach(([key, value]) => {
      if (value.trim() !== "") {
        result = result.filter((item) => {
          const column = columns.find((col) => col.key === key)
          if (!column) return true

          // Use filterValue if available, otherwise use cell content
          if (column.filterValue) {
            const filterableValue = column.filterValue(item).toLowerCase()
            return filterableValue.includes(value.toLowerCase())
          } else {
            // Get the cell content as string
            const cellContent = String(column.cell(item)).toLowerCase()
            return cellContent.includes(value.toLowerCase())
          }
        })
      }
    })

    setFilteredData(result)
  }, [data, filters, columns])

  // Handle column sort
  const handleSort = (key: string) => {
    const newDirection = sortColumn === key && sortDirection === "ascending" ? "descending" : "ascending"

    setSortColumn(key)
    setSortDirection(newDirection)

    if (onSort) {
      onSort(key, newDirection)
    }
  }

  // Handle filter change
  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }))

    if (onFilter) {
      onFilter(key, value)
    }
  }

  // Clear filter for a specific column
  const clearFilter = (key: string) => {
    setFilters((prev) => {
      const newFilters = { ...prev }
      delete newFilters[key]
      return newFilters
    })
  }

  return (
    <Table className={className}>
      <TableHeader className="bg-accent/50">
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column.key} className="p-0">
              <div className="p-2">
                <div className="flex items-center justify-between mb-2">
                  <span>{column.header}</span>
                  {column.enableSorting !== false && (
                    <Button variant="ghost" size="sm" onClick={() => handleSort(column.key)} className="h-8 w-8 p-0">
                      <ArrowUpDown className="h-4 w-4" />
                      <span className="sr-only">Sort by {column.key}</span>
                    </Button>
                  )}
                </div>
                {column.enableFiltering !== false && (
                  <div className="relative">
                    <Search className="absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder={`Filter ${column.key}...`}
                      value={filters[column.key] || ""}
                      onChange={(e) => handleFilterChange(column.key, e.target.value)}
                      className="h-8 w-full pl-8 text-xs"
                    />
                    {filters[column.key] && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => clearFilter(column.key)}
                        className="absolute right-1 top-1/2 h-6 w-6 -translate-y-1/2 p-0"
                      >
                        <X className="h-3 w-3" />
                        <span className="sr-only">Clear filter</span>
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {filteredData.length > 0 ? (
          filteredData.map((item) => (
            <TableRow key={keyExtractor(item)} className="hover:bg-accent/20">
              {columns.map((column) => (
                <TableCell key={`${keyExtractor(item)}-${column.key}`}>{column.cell(item)}</TableCell>
              ))}
            </TableRow>
          ))
        ) : (
          <TableRow>
            <TableCell colSpan={columns.length} className="text-center py-8 text-muted-foreground">
              {emptyMessage}
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  )
}

