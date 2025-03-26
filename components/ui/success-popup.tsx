// Create a new reusable success popup component
"use client"

import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { CheckCircle2 } from "lucide-react"
import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"

interface SuccessPopupProps {
  title: string
  message: string
  redirectUrl: string
  redirectLabel: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SuccessPopup({ title, message, redirectUrl, redirectLabel, open, onOpenChange }: SuccessPopupProps) {
  const router = useRouter()
  const [countdown, setCountdown] = useState(5)

  useEffect(() => {
    if (!open) return

    // Auto-redirect countdown
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          router.push(redirectUrl)
          onOpenChange(false)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [open, router, redirectUrl, onOpenChange])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/20 mb-4">
            <CheckCircle2 className="h-6 w-6 text-green-600 dark:text-green-400" />
          </div>
          <DialogTitle className="text-center text-xl">{title}</DialogTitle>
        </DialogHeader>
        <div className="text-center py-4">
          <p className="text-muted-foreground">{message}</p>
        </div>
        <DialogFooter className="flex flex-col sm:flex-row sm:justify-center gap-2">
          <Button
            onClick={() => {
              router.push(redirectUrl)
              onOpenChange(false)
            }}
            className="w-full sm:w-auto"
          >
            {redirectLabel} ({countdown})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

