"use client"

import type React from "react"

import { useState, useEffect, useMemo } from "react"
import { getWebinars, updateWebinarStatus } from "@/services/webinar-service"
import type { WebinarStatus } from "@/types/webinar-status"
import { WebinarsTable } from "@/components/webinars/webinars-table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"
import { Search, X } from "lucide-react"
import { useLanguage } from "@/components/language/language-provider"
import { useToast } from "@/hooks/use-toast"
import type { Webinar } from "@/types/webinar"

export default function WebinarsPage() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const [allWebinars, setAllWebinars] = useState<Webinar[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [currentPage, setCurrentPage] = useState(0)
  const pageSize = 10


  useEffect(() => {
    const fetchAllWebinars = async () => {
      try {
        setIsLoading(true)
        const response = await getWebinars(0, 1000) 
        setAllWebinars(response.content || [])
      } catch (error) {
        console.error("Error fetching webinars:", error)
        toast({
          title: t("common.error"),
          description: t("webinars.fetchError"),
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchAllWebinars()
  }, [t, toast])

  const filteredWebinars = useMemo(() => {
    if (!searchQuery.trim()) {
      return allWebinars
    }

    const query = searchQuery.toLowerCase()
    return allWebinars.filter(
      (webinar) =>
        webinar.title?.toLowerCase().includes(query) ||
        webinar.clientName?.toLowerCase().includes(query) ||
        webinar.description?.toLowerCase().includes(query),
    )
  }, [allWebinars, searchQuery])

 
  const totalFilteredWebinars = filteredWebinars.length
  const totalPages = Math.ceil(totalFilteredWebinars / pageSize)

 
  const currentWebinars = useMemo(() => {
    const startIndex = currentPage * pageSize
    return filteredWebinars.slice(startIndex, startIndex + pageSize)
  }, [filteredWebinars, currentPage, pageSize])

  const handleClearSearch = () => {
    setSearchQuery("")
    setCurrentPage(0)
  }

  const handleStatusChange = async (id: number, status: WebinarStatus) => {
    try {
      await updateWebinarStatus(id, status)

      setAllWebinars((prevWebinars) =>
        prevWebinars.map((webinar) => (webinar.id === id ? { ...webinar, webinarStatus: status } : webinar)),
      )

      toast({
        title: t("common.success"),
        description: t("webinars.statusUpdateSuccess"),
      })

      return Promise.resolve()
    } catch (error) {
      console.error("Error updating webinar status:", error)

      toast({
        title: t("common.error"),
        description: t("webinars.statusUpdateError"),
        variant: "destructive",
      })

      return Promise.reject(error)
    }
  }

  const handlePageChange = (page: number) => {
    if (page >= 0 && page < totalPages) {
      setCurrentPage(page)
    }
  }

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      setCurrentPage(0)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col space-y-4">
        <h1 className="text-2xl font-bold">{t("webinars.management")}</h1>

        <div className="relative w-full max-w-md">
          <Input
            placeholder={t("common.search")}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value)
              setCurrentPage(0) 
            }}
            onKeyDown={handleInputKeyDown}
            className="pr-16"
          />
          {searchQuery && (
            <Button variant="ghost" size="sm" className="absolute right-8 top-0 h-full" onClick={handleClearSearch}>
              <X className="h-4 w-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="absolute right-0 top-0 h-full"
            onClick={() => setCurrentPage(0)}
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <WebinarsTable webinars={currentWebinars} onStatusChange={handleStatusChange} isLoading={isLoading} />

      {!isLoading && totalPages > 1 && (
        <Pagination className="mt-4">
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => handlePageChange(currentPage - 1)}
                className={currentPage === 0 ? "pointer-events-none opacity-50" : "cursor-pointer"}
              />
            </PaginationItem>

            {Array.from({ length: Math.min(totalPages, 5) }).map((_, index) => {
              let pageToShow = index
              if (totalPages > 5) {
                if (currentPage < 3) {
                  pageToShow = index
                } else if (currentPage > totalPages - 3) {
                  pageToShow = totalPages - 5 + index
                } else {
                  pageToShow = currentPage - 2 + index
                }
              }

              return (
                <PaginationItem key={index}>
                  <PaginationLink
                    onClick={() => handlePageChange(pageToShow)}
                    isActive={currentPage === pageToShow}
                    className="cursor-pointer"
                  >
                    {pageToShow + 1}
                  </PaginationLink>
                </PaginationItem>
              )
            })}

            <PaginationItem>
              <PaginationNext
                onClick={() => handlePageChange(currentPage + 1)}
                className={currentPage === totalPages - 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  )
}
