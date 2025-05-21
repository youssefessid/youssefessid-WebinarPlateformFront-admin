"use client"

import { useState } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Separator } from "@/components/ui/separator"
import { toast } from "@/components/ui/use-toast"
import type { Webinar } from "@/types/webinar"
import type { WebinarStatus } from "@/types/webinar-status"

interface WebinarDetailsDialogProps {
  webinar: Webinar
  open: boolean
  onClose: () => void
  onStatusChange?: (id: number, status: WebinarStatus) => Promise<void>
}

export function WebinarDetailsDialog({ webinar, open, onClose, onStatusChange }: WebinarDetailsDialogProps) {
  const { t } = useLanguage()
  const [status, setStatus] = useState<WebinarStatus>(webinar.webinarStatus)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleStatusChange = async () => {
    if (!onStatusChange || status === webinar.webinarStatus) {
      onClose()
      return
    }

    try {
      setIsSubmitting(true)
      await onStatusChange(webinar.id, status)
      toast({
        title: t("common.success"),
        description: t("webinars.statusUpdated"),
      })
      onClose()
    } catch (error) {
      console.error("Failed to update webinar status:", error)
      toast({
        title: t("common.error"),
        description: t("webinars.statusUpdateFailed"),
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-"
    return new Date(dateString).toLocaleString()
  }

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{webinar.title}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="font-medium text-sm">{t("clients.name")}</h3>
              <p>{webinar.clientName}</p>
            </div>
            <div>
              <h3 className="font-medium text-sm">{t("webinars.scheduledDate")}</h3>
              <p>{formatDate(webinar.scheduledDateTime)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <h3 className="font-medium text-sm">{t("webinars.duration")}</h3>
              <p>
                {webinar.durationMinutes} {t("webinars.minutes")}
              </p>
            </div>
            <div>
              <h3 className="font-medium text-sm">{t("webinars.speaker")}</h3>
              <p>{webinar.speakerName || "-"}</p>
            </div>
          </div>

          {webinar.description && (
            <div>
              <h3 className="font-medium text-sm">{t("webinars.description")}</h3>
              <p className="text-sm">{webinar.description}</p>
            </div>
          )}

          <Separator className="my-2" />

          <div>
            <h3 className="font-medium text-sm mb-2">{t("webinars.changeStatus")}</h3>
            <RadioGroup value={status} onValueChange={(value) => setStatus(value as WebinarStatus)}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="PROCESSING" id="processing" />
                <Label htmlFor="processing">{t("status.processing")}</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="VALIDATED" id="validated" />
                <Label htmlFor="validated">{t("status.active")}</Label>
              </div>
            </RadioGroup>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleStatusChange} disabled={isSubmitting}>
            {isSubmitting ? t("common.saving") : t("common.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
