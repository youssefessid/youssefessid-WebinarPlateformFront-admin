"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { StatusFilter } from "@/components/subscriptions/status-filter"
import { SubscriptionDialog } from "@/components/subscriptions/subscription-dialog"
import { DeleteSubscriptionDialog } from "@/components/subscriptions/delete-subscription-dialog"
import { CalendarIcon, Pencil, Trash2, RefreshCw } from "lucide-react"
import type { Subscription } from "@/types/subscription"
import type { Client } from "@/types/client"
import type { Plan } from "@/types/plan"
import { SubscriptionStatus } from "@/types/subscription-status"
import { getSubscriptions, updateSubscriptionStatus, cancelSubscription } from "@/services/subscription-service"
import { getClients } from "@/services/client-service"
import { getPlans } from "@/services/plan-service"
import { useToast } from "@/hooks/use-toast"

export function SubscriptionsTable() {
  const { t } = useLanguage()
  const { toast } = useToast()
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [filteredSubscriptions, setFilteredSubscriptions] = useState<Subscription[]>([])
  const [clients, setClients] = useState<Client[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")

  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | undefined>(undefined)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    setIsLoading(true)
    try {
      const [subscriptionsData, clientsData, plansData] = await Promise.all([
        getSubscriptions(),
        getClients(),
        getPlans(),
      ])

      // Log the date formats to help with debugging
      if (subscriptionsData.length > 0) {
        console.log("Sample subscription dates:", {
          startDate: subscriptionsData[0].startDate,
          endDate: subscriptionsData[0].endDate,
        })
      }

      setSubscriptions(subscriptionsData)
      setFilteredSubscriptions(subscriptionsData)
      setClients(clientsData)
      setPlans(plansData)
    } catch (error) {
      console.error("Error fetching data:", error)
      toast({
        title: t("common.error"),
        description: "Failed to fetch subscription data",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusColor = (status: SubscriptionStatus) => {
    switch (status) {
      case SubscriptionStatus.ACTIVE:
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      case SubscriptionStatus.PAID:
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300"
      case SubscriptionStatus.EXPIRED:
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      case SubscriptionStatus.INACTIVE:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300"
      case SubscriptionStatus.CANCELLED:
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
      case SubscriptionStatus.PROCESSING:
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300"
      default:
        return ""
    }
  }

  const handleStatusChange = (status: string) => {
    if (status === "all") {
      setFilteredSubscriptions(applySearch(subscriptions, searchQuery))
    } else {
      setFilteredSubscriptions(
        applySearch(
          subscriptions.filter((sub) => sub.status === (status as SubscriptionStatus)),
          searchQuery,
        ),
      )
    }
  }

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    const query = e.target.value
    setSearchQuery(query)
    setFilteredSubscriptions(applySearch(subscriptions, query))
  }

  const applySearch = (subs: Subscription[], query: string) => {
    if (!query) return subs

    return subs.filter((sub) => {
      const client = clients.find((c) => c.id === Number(sub.clientId)) // Convert clientId to number for comparison
      const plan = plans.find((p) => p.id === sub.planId)

      return (
        (client && client.name.toLowerCase().includes(query.toLowerCase())) ||
        (plan &&
          t(`plans.${(plan.planType ?? "").toLowerCase()}`)
            .toLowerCase()
            .includes(query.toLowerCase()))
      )
    })
  }

  const handleUpdateSubscription = async (data: Partial<Subscription>) => {
    if (!selectedSubscription) return

    try {
      setIsLoading(true)
      await updateSubscriptionStatus(selectedSubscription.id, data.status as SubscriptionStatus)

      await fetchData()
      setIsEditDialogOpen(false)

      toast({
        title: t("common.success"),
        description: t("subscriptions.updateSuccess"),
      })
    } catch (error) {
      console.error("Error updating subscription:", error)
      toast({
        title: t("common.error"),
        description: t("subscriptions.updateError"),
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteSubscription = async () => {
    if (!selectedSubscription) return

    try {
      setIsLoading(true)
      await cancelSubscription(selectedSubscription.id)

      await fetchData()
      setIsDeleteDialogOpen(false)

      toast({
        title: t("common.success"),
        description: t("subscriptions.cancelSuccess"),
      })
    } catch (error) {
      console.error("Error cancelling subscription:", error)
      toast({
        title: t("common.error"),
        description: t("subscriptions.cancelError"),
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const openEditDialog = (subscription: Subscription) => {
    setSelectedSubscription(subscription)
    setIsEditDialogOpen(true)
  }

  const openDeleteDialog = (subscription: Subscription) => {
    setSelectedSubscription(subscription)
    setIsDeleteDialogOpen(true)
  }

  // Helper function to safely format dates for display
  const displayDate = (dateString: string | undefined) => {
    if (!dateString) return "N/A"

    try {
      console.log(`Formatting date: ${dateString}`)

      // Handle numeric strings that might be timestamps
      if (/^\d+$/.test(dateString)) {
        const date = new Date(Number.parseInt(dateString))
        if (!isNaN(date.getTime())) {
          return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" })
        }
      }

      const date = new Date(dateString)
      if (!isNaN(date.getTime())) {
        return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric" })
      }

      return dateString
    } catch (error) {
      console.error("Error displaying date:", error, dateString)
      return dateString
    }
  }

  const columns = [
    {
      key: "clientId",
      title: t("clients.name"),
      render: (subscription: Subscription) => {
        const client = clients.find((c) => c.id === Number(subscription.clientId)) 
        return client ? client.name : ""
      },
    },
    {
      key: "planId",
      title: t("plans.name"),
      render: (subscription: Subscription) => {
        const plan = plans.find((p) => p.id === subscription.planId)
        return plan ? t(`plans.${(plan.planType ?? "").toLowerCase()}`) : "Unknown Plan"
      },
    },
    {
      key: "startDate",
      title: t("dates.startDate"),
      render: (subscription: Subscription) => (
        <div className="flex items-center">
          <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
          {displayDate(subscription.startDate)}
        </div>
      ),
    },
    {
      key: "endDate",
      title: t("dates.endDate"),
      render: (subscription: Subscription) => (
        <div className="flex items-center">
          <CalendarIcon className="mr-2 h-4 w-4 text-muted-foreground" />
          {displayDate(subscription.endDate)}
        </div>
      ),
    },
    {
      key: "status",
      title: t("status.status"),
      render: (subscription: Subscription) => (
        <Badge className={getStatusColor(subscription.status)}>
          {t(`status.${subscription.status.toLowerCase()}`).toUpperCase()}
        </Badge>
      ),
    },

    {
      key: "actions",
      title: t("common.actions"),
      render: (subscription: Subscription) => (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 border-0 bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700"
            onClick={() => openEditDialog(subscription)}
          >
            <Pencil className="h-4 w-4" />
            <span className="sr-only">{t("common.edit")}</span>
          </Button>

          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8 border-0 bg-red-50 text-red-600 hover:bg-red-100 hover:text-red-700"
            onClick={() => openDeleteDialog(subscription)}
          >
            <Trash2 className="h-4 w-4" />
            <span className="sr-only">{t("common.delete")}</span>
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <StatusFilter onStatusChange={handleStatusChange} />
          <Button variant="outline" size="icon" onClick={fetchData} disabled={isLoading} title={t("common.refresh")}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <DataTable
          data={filteredSubscriptions}
          columns={columns}
          searchPlaceholder={t("common.search")}
          isLoading={isLoading}
        />
      </div>

      <SubscriptionDialog
        isOpen={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        onSave={handleUpdateSubscription}
        subscription={selectedSubscription}
        clients={clients}
        plans={plans}
        title={t("subscriptions.editSubscription")}
      />

      <DeleteSubscriptionDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteSubscription}
        subscriptionId={selectedSubscription?.id || ""}
      />
    </div>
  )
}
