"use client"

import { useState } from "react"
import { useLanguage } from "@/components/language/language-provider"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface DeleteSubscriptionDialogProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  subscriptionId: string
}

export function DeleteSubscriptionDialog({
  isOpen,
  onClose,
  onConfirm,
  subscriptionId,
}: DeleteSubscriptionDialogProps) {
  const { t } = useLanguage()
  const [isDeleting, setIsDeleting] = useState(false)

  const handleConfirm = async () => {
    setIsDeleting(true)
    try {
      await onConfirm()
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("subscriptions.cancelSubscription")}</AlertDialogTitle>
          <AlertDialogDescription>{t("subscriptions.cancelSubscriptionConfirmation")}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>{t("common.cancel")}</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm} disabled={isDeleting} className="bg-red-600 hover:bg-red-700">
            {isDeleting ? t("common.cancelling") : t("common.confirm")}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
