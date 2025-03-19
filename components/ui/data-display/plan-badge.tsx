"use client"

import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/contexts/LanguageContext"

interface PlanBadgeProps {
  planId: string
  size?: "sm" | "md" | "lg"
  className?: string
}

// Plan color mapping
const planColors = {
  basic: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  premium: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  enterprise: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  default: "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300",
}

export function PlanBadge({ planId, size = "md", className = "" }: PlanBadgeProps) {
  const { language } = useLanguage()

  // Get plan label based on language
  const getPlanLabel = (id: string) => {
    if (language === "en") {
      switch (id) {
        case "basic":
          return "Basic Plan"
        case "premium":
          return "Premium Plan"
        case "enterprise":
          return "Enterprise Plan"
        default:
          return id
      }
    } else {
      switch (id) {
        case "basic":
          return "Plan Basique"
        case "premium":
          return "Plan Premium"
        case "enterprise":
          return "Plan Entreprise"
        default:
          return id
      }
    }
  }

  // Get color class based on plan ID
  const getColorClass = (id: string) => {
    return planColors[id as keyof typeof planColors] || planColors.default
  }

  // Size classes
  const sizeClasses = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
    lg: "px-4 py-1.5 text-base",
  }

  return (
    <Badge
      className={`${getColorClass(planId)} ${sizeClasses[size]} transition-all duration-300 hover:scale-105 ${className}`}
    >
      {getPlanLabel(planId)}
    </Badge>
  )
}

