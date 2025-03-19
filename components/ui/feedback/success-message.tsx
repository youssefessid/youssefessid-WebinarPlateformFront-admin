"use client"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle2 } from "lucide-react"
import type { ReactNode } from "react"

interface SuccessMessageProps {
  title: string
  message: string
  primaryAction?: {
    label: string
    onClick: () => void
  }
  secondaryAction?: {
    label: string
    onClick: () => void
  }
  icon?: ReactNode
  className?: string
}

export function SuccessMessage({
  title,
  message,
  primaryAction,
  secondaryAction,
  icon = <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />,
  className = "",
}: SuccessMessageProps) {
  return (
    <Card className={`w-full border-accent ${className}`}>
      <CardContent className="pt-6 flex flex-col items-center justify-center min-h-[400px]">
        {icon}
        <h2 className="text-2xl font-bold mb-2 text-primary">{title}</h2>
        <p className="text-muted-foreground text-center mb-6">{message}</p>

        {(primaryAction || secondaryAction) && (
          <div className="flex gap-4">
            {secondaryAction && (
              <Button variant="outline" onClick={secondaryAction.onClick}>
                {secondaryAction.label}
              </Button>
            )}

            {primaryAction && (
              <Button className="bg-primary text-white hover:bg-primary/90" onClick={primaryAction.onClick}>
                {primaryAction.label}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

