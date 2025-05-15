"use client"

import { useState, useEffect } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { CalendarIcon } from "lucide-react"
import { format, parseISO } from "date-fns"
import type { Subscription } from "@/types/subscription"
import type { Client } from "@/types/client"
import type { Plan } from "@/types/plan"
import { SubscriptionStatus } from "@/types/subscription-status"

interface SubscriptionDialogProps {
  isOpen: boolean
  onClose: () => void
  onSave: (data: Partial<Subscription>) => void
  subscription?: Subscription
  clients: Client[]
  plans: Plan[]
  title: string
}

export function SubscriptionDialog({
  isOpen,
  onClose,
  onSave,
  subscription,
  clients,
  plans,
  title,
}: SubscriptionDialogProps) {
  const { t } = useLanguage()
  const [clientId, setClientId] = useState<string>("")
  const [planId, setPlanId] = useState<string>("")
  const [startDate, setStartDate] = useState<Date | undefined>(undefined)
  const [status, setStatus] = useState<SubscriptionStatus>(SubscriptionStatus.PROCESSING)
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (subscription) {
      setClientId(subscription.clientId)
      setPlanId(subscription.planId)

      try {
        // Since subscription.startDate is a string, parse it directly
        setStartDate(parseISO(subscription.startDate))
      } catch (error) {
        console.error("Error parsing date:", error)
        setStartDate(new Date()) // Fallback to current date if parsing fails
      }

      setStatus(subscription.status)
    } else {
      setClientId("")
      setPlanId("")
      setStartDate(new Date())
      setStatus(SubscriptionStatus.PROCESSING)
    }
  }, [subscription, isOpen])

  const handleSubmit = async () => {
    if (!clientId || !planId || !startDate) {
      return
    }

    setIsSubmitting(true)
    try {
      const data: Partial<Subscription> = {
        clientId,
        planId,
        startDate: startDate.toISOString().split("T")[0], // startDate is guaranteed to be a Date due to guard clause
        status,
      }

      await onSave(data)
      onClose()
    } catch (error) {
      console.error("Error saving subscription:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="client" className="text-right">
              {t("admins.client")}
            </Label>
            <div className="col-span-3">
              <Select value={clientId} onValueChange={setClientId} disabled={!!subscription}>
                <SelectTrigger id="client">
                  <SelectValue placeholder={t("subscriptions.selectClient")} />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={String(client.id)}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="plan" className="text-right">
              {t("clients.plan")}
            </Label>
            <div className="col-span-3">
              <Select value={planId} onValueChange={setPlanId} disabled={!!subscription}>
                <SelectTrigger id="plan">
                  <SelectValue placeholder={t("subscriptions.selectPlan")} />
                </SelectTrigger>
                <SelectContent>
                  {plans.map((plan) => (
                    <SelectItem key={plan.id} value={String(plan.id)}>
                      {t(`plans.${(plan.planType ?? "").toLowerCase()}`)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="startDate" className="text-right">
              {t("dates.startDate")}
            </Label>
            <div className="col-span-3">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                    disabled={!!subscription}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {startDate ? format(startDate, "PPP") : <span>{t("dates.pickDate")}</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={startDate} onSelect={(date) => setStartDate(date)} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          </div>
          {subscription && (
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">
                {t("status.status")}
              </Label>
              <div className="col-span-3">
                <Select value={status} onValueChange={(value) => setStatus(value as SubscriptionStatus)}>
                  <SelectTrigger id="status">
                    <SelectValue placeholder={t("status.selectStatus")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={SubscriptionStatus.ACTIVE}>{t("status.active")}</SelectItem>
                    <SelectItem value={SubscriptionStatus.PAID}>{t("status.paid")}</SelectItem>
                    <SelectItem value={SubscriptionStatus.PROCESSING}>{t("status.processing")}</SelectItem>
                    <SelectItem value={SubscriptionStatus.INACTIVE}>{t("status.inactive")}</SelectItem>
                    <SelectItem value={SubscriptionStatus.EXPIRED}>{t("status.expired")}</SelectItem>
                    <SelectItem value={SubscriptionStatus.CANCELLED}>{t("status.cancelled")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting || !clientId || !planId || !startDate}>
            {isSubmitting ? t("common.saving") : t("common.save")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

