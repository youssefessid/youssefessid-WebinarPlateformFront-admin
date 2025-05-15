"use client"

import { useState } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Button } from "@/components/ui/button"
import { Check, ChevronDown } from "lucide-react"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

interface PlanTypeFilterProps {
  onPlanTypeChange: (planType: string) => void
}

export function PlanTypeFilter({ onPlanTypeChange }: PlanTypeFilterProps) {
  const { t } = useLanguage()
  const [selectedPlanType, setSelectedPlanType] = useState<string>("all")

  const planTypes = [
    { value: "all", label: "plans.allTypes" },
    { value: "basic", label: "plans.basic" },
    { value: "pro", label: "plans.pro" },
    { value: "enterprise", label: "plans.enterprise" },
  ]

  const handlePlanTypeChange = (value: string) => {
    setSelectedPlanType(value)
    onPlanTypeChange(value)
  }

  return (
    <div className="space-y-1.5">
      <label className="text-sm font-medium">{t("plans.type")}</label>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="w-full justify-between sm:w-[200px]">
            {t(planTypes.find((type) => type.value === selectedPlanType)?.label || "plans.allTypes")}
            <ChevronDown className="ml-2 h-4 w-4 opacity-50" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent className="w-full sm:w-[200px]">
          {planTypes.map((type) => (
            <DropdownMenuItem
              key={type.value}
              className={cn(
                "flex items-center justify-between",
                selectedPlanType === type.value && "bg-accent text-accent-foreground",
              )}
              onClick={() => handlePlanTypeChange(type.value)}
            >
              {t(type.label)}
              {selectedPlanType === type.value && <Check className="h-4 w-4" />}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
