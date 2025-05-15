"use client"

import { useState } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Button } from "@/components/ui/button"
import { Check, ChevronDown } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

interface StatusFilterProps {
  onStatusChange: (status: string) => void
}

export function StatusFilter({ onStatusChange }: StatusFilterProps) {
  const { t } = useLanguage()
  const [selectedStatus, setSelectedStatus] = useState<string>("all")

  const statuses = [
    { value: "all", label: "status.allStatuses" },
    { value: "active", label: "status.active" },
    { value: "expired", label: "status.expired" },
    { value: "cancelled", label: "status.cancelled" },
    { value: "paid", label: "status.paid" },
    { value: "inactive", label: "status.inactive" },
    { value: "processing", label: "status.processing" },
  ]

  const handleStatusChange = (value: string) => {
    setSelectedStatus(value)
    onStatusChange(value.toUpperCase())
  }

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{t("status.status")}</label>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="w-full justify-between sm:w-[200px]">
            {t(statuses.find((status) => status.value === selectedStatus)?.label || "status.allStatuses")}
            <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-full sm:w-[200px]">
          {statuses.map((status) => (
            <DropdownMenuItem
              key={status.value}
              className={cn(
                "flex items-center justify-between",
                selectedStatus === status.value && "bg-accent text-accent-foreground",
              )}
              onClick={() => handleStatusChange(status.value)}
            >
              {t(status.label)}
              {selectedStatus === status.value && <Check className="h-4 w-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
