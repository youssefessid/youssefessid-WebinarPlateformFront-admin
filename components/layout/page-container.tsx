import type React from "react"
import { cn } from "@/lib/utils"

type MaxWidth = "sm" | "md" | "lg" | "xl" | "2xl" | "3xl" | "4xl" | "5xl" | "6xl" | "7xl" | "full"

interface PageContainerProps {
  children: React.ReactNode
  maxWidth?: MaxWidth
  className?: string
}

export function PageContainer({ children, maxWidth = "full", className }: PageContainerProps) {
  return (
    <main className={cn("container mx-auto py-10 px-4 md:px-6", className)}>
      <div className={cn(`max-w-${maxWidth} mx-auto`)}>{children}</div>
    </main>
  )
}

