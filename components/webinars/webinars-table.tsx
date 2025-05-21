"use client"

import { useState } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { WebinarDetailsDialog } from "@/components/webinars/webinar-details-dialog"
import type { Webinar } from "@/types/webinar"
import type { WebinarStatus } from "@/types/webinar-status"
import { Pencil } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

interface WebinarsTableProps {
  webinars: Webinar[]
  onStatusChange?: (id: number, status: WebinarStatus) => Promise<void>
  isLoading?: boolean
  onRefresh?: () => void
}

export function WebinarsTable({ webinars, onStatusChange, isLoading = false, onRefresh }: WebinarsTableProps) {
  const { t } = useLanguage()
  const [selectedWebinar, setSelectedWebinar] = useState<Webinar | null>(null)
  const [isDetailsOpen, setIsDetailsOpen] = useState(false)

  const handleOpenDetails = (webinar: Webinar) => {
    setSelectedWebinar(webinar)
    setIsDetailsOpen(true)
  }

  const handleCloseDetails = () => {
    setIsDetailsOpen(false)
    setSelectedWebinar(null)
    if (onRefresh) {
      onRefresh()
    }
  }

  const getStatusBadge = (status: WebinarStatus) => {
    switch (status) {
      case "VALIDATED":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">{t("status.active")}</Badge>
      case "PROCESSING":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">{t("status.processing")}</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  if (isLoading) {
    return (
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("webinars.title")}</TableHead>
              <TableHead>{t("clients.name")}</TableHead>
              <TableHead>{t("webinars.scheduledDate")}</TableHead>
              <TableHead>{t("webinars.duration")}</TableHead>
              <TableHead>{t("status.status")}</TableHead>
              <TableHead className="text-right">{t("common.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }).map((_, index) => (
              <TableRow key={index}>
                <TableCell>
                  <Skeleton className="h-5 w-[250px]" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-5 w-[150px]" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-5 w-[180px]" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-5 w-[60px]" />
                </TableCell>
                <TableCell>
                  <Skeleton className="h-5 w-[100px]" />
                </TableCell>
                <TableCell className="text-right">
                  <Skeleton className="h-9 w-9 ml-auto" />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    )
  }

  if (!webinars.length) {
    return (
      <div className="rounded-md border p-8 text-center">
        <p className="text-muted-foreground">{t("webinars.noWebinars")}</p>
      </div>
    )
  }

  return (
    <>
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("webinars.title")}</TableHead>
              <TableHead>{t("clients.name")}</TableHead>
              <TableHead>{t("webinars.scheduledDate")}</TableHead>
              <TableHead>{t("webinars.duration")}</TableHead>
              <TableHead>{t("status.status")}</TableHead>
              <TableHead className="text-right">{t("common.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {webinars.map((webinar) => (
              <TableRow key={webinar.id}>
                <TableCell className="font-medium">{webinar.title}</TableCell>
                <TableCell>{webinar.clientName}</TableCell>
                <TableCell>
                  {webinar.scheduledDateTime ? new Date(webinar.scheduledDateTime).toLocaleString() : "-"}
                </TableCell>
                <TableCell>
                  {webinar.durationMinutes} {t("webinars.minutes")}
                </TableCell>
                <TableCell>{getStatusBadge(webinar.webinarStatus)}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleOpenDetails(webinar)}
                    title={t("webinars.editStatus")}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {selectedWebinar && (
        <WebinarDetailsDialog
          webinar={selectedWebinar}
          open={isDetailsOpen}
          onClose={handleCloseDetails}
          onStatusChange={onStatusChange}
        />
      )}
    </>
  )
}
