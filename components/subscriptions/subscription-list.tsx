"use client"

import { useState, useEffect } from "react"
import { useSubscriptionStore } from "@/store/subscriptionStore"
import { useClientStore } from "@/store/clientStore"
import { usePlanStore } from "@/store/planStore"
import { type Subscription, SubscriptionStatus } from "@/types/Subscription"
import { useLanguage } from "@/contexts/LanguageContext"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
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
import { format } from "date-fns"
import { Calendar, X, AlertCircle, Clock } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { toast } from "@/components/ui/use-toast"
import { SearchInput } from "@/components/ui/inputs/search-input"

export function SubscriptionList() {
  const { t } = useLanguage()
  const { subscriptions, isLoading, error, fetchSubscriptions, updateSubscriptionStatus, cancelSubscription } =
    useSubscriptionStore()
  const { clients, fetchClients } = useClientStore()
  const { plans, fetchPlans } = usePlanStore()
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [selectedSubscription, setSelectedSubscription] = useState<Subscription | null>(null)
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false)
  const [actionType, setActionType] = useState<"cancel" | "status">("cancel")
  const [newStatus, setNewStatus] = useState<SubscriptionStatus>(SubscriptionStatus.ACTIVE)

  useEffect(() => {
    fetchSubscriptions()
    fetchClients()
    fetchPlans()

    // Debug: Log the fetched data to verify
    console.log("Subscriptions:", subscriptions)
    console.log("Clients:", clients)
    console.log("Plans:", plans)
  }, [fetchSubscriptions, fetchClients, fetchPlans])

  const handleSearch = (value: string) => {
    setSearchTerm(value)
  }

  const handleStatusFilterChange = (value: string) => {
    setStatusFilter(value)
  }

  const openCancelDialog = (subscription: Subscription) => {
    setSelectedSubscription(subscription)
    setActionType("cancel")
    setIsConfirmDialogOpen(true)
  }

  const openStatusChangeDialog = (subscription: Subscription, status: SubscriptionStatus) => {
    setSelectedSubscription(subscription)
    setNewStatus(status)
    setActionType("status")
    setIsConfirmDialogOpen(true)
  }

  const handleConfirmAction = async () => {
    if (!selectedSubscription) return

    try {
      if (actionType === "cancel") {
        const success = await cancelSubscription(selectedSubscription.id)
        if (success) {
          toast({
            title: t("subscription.cancelSuccess"),
            description: t("subscription.cancelSuccessMessage"),
          })
        }
      } else {
        const updated = await updateSubscriptionStatus(selectedSubscription.id, newStatus)
        if (updated) {
          toast({
            title: t("subscription.updateSuccess"),
            description: t("subscription.updateSuccessMessage"),
          })
        }
      }
    } catch (error) {
      toast({
        title: t("subscription.error"),
        description: t("subscription.actionError"),
        variant: "destructive",
      })
    } finally {
      setIsConfirmDialogOpen(false)
      setSelectedSubscription(null)
    }
  }

  const getStatusBadge = (status: SubscriptionStatus) => {
    switch (status) {
      case SubscriptionStatus.ACTIVE:
        return <Badge className="bg-green-500">{t(`subscription.status.${status.toLowerCase()}`)}</Badge>
      case SubscriptionStatus.EXPIRED:
        return <Badge className="bg-gray-500">{t(`subscription.status.${status.toLowerCase()}`)}</Badge>
      case SubscriptionStatus.CANCELLED:
        return <Badge className="bg-red-500">{t(`subscription.status.${status.toLowerCase()}`)}</Badge>
      case SubscriptionStatus.PAID:
        return <Badge className="bg-blue-500">{t(`subscription.status.${status.toLowerCase()}`)}</Badge>
      case SubscriptionStatus.INACTIVE:
        return <Badge className="bg-yellow-500">{t(`subscription.status.${status.toLowerCase()}`)}</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), "dd/MM/yyyy")
    } catch (error) {
      return dateString
    }
  }

  const formatDateTime = (dateTimeString: string) => {
    try {
      return format(new Date(dateTimeString), "dd/MM/yyyy HH:mm")
    } catch (error) {
      return dateTimeString
    }
  }

  // Helper function to get client name from clientId
  const getClientName = (clientId: number | null) => {
    if (!clientId) return "Unknown Client"
    const client = clients.find((c) => c.id === clientId)
    return client ? client.name : "Unknown Client"
  }

  // Helper function to get plan type from planId
  const getPlanType = (planId: number | null) => {
    if (!planId) return "Unknown Plan"
    const plan = plans.find((p) => p.id === planId)
    return plan ? plan.planType : "Unknown Plan"
  }

  const filteredSubscriptions = subscriptions.filter((subscription) => {
    const clientName = getClientName(subscription.clientId)
    const planType = getPlanType(subscription.planId)

    const matchesSearch =
      String(subscription.id).includes(searchTerm) ||
      clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      planType.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || subscription.status.toLowerCase() === statusFilter.toLowerCase()

    return matchesSearch && matchesStatus
  })

  if (isLoading) {
    return <LoadingSpinner />
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 text-red-800 rounded-md">
        <h3 className="flex items-center gap-2 font-semibold">
          <AlertCircle className="h-5 w-5" />
          {t("subscription.error")}
        </h3>
        <p>{error}</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between gap-4">
        <SearchInput
          placeholder={t("subscription.search")}
          value={searchTerm}
          onChange={handleSearch}
          className="w-full sm:w-64"
        />
        <Select value={statusFilter} onValueChange={handleStatusFilterChange}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder={t("subscription.filterByStatus")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("subscription.allStatuses")}</SelectItem>
            <SelectItem value="active">{t("subscription.status.active")}</SelectItem>
            <SelectItem value="expired">{t("subscription.status.expired")}</SelectItem>
            <SelectItem value="cancelled">{t("subscription.status.cancelled")}</SelectItem>
            <SelectItem value="paid">{t("subscription.status.paid")}</SelectItem>
            <SelectItem value="inactive">{t("subscription.status.inactive")}</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {filteredSubscriptions.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-md">
          <p className="text-gray-500">{t("subscription.noSubscriptions")}</p>
        </div>
      ) : (
        <div className="border rounded-md overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>{t("subscription.client")}</TableHead>
                <TableHead>{t("subscription.plan")}</TableHead>
                <TableHead>{t("subscription.startDate")}</TableHead>
                <TableHead>{t("subscription.endDate")}</TableHead>
                <TableHead>{t("subscription.status")}</TableHead>
                <TableHead>{t("subscription.createdAt")}</TableHead>
                <TableHead className="text-right">{t("common.actions")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSubscriptions.map((subscription) => (
                <TableRow key={subscription.id}>
                  {/* ID column */}
                  <TableCell className="font-medium">{subscription.id}</TableCell>

                  {/* Client column - show client name */}
                  <TableCell>{getClientName(subscription.clientId)}</TableCell>

                  {/* Plan column - show plan type */}
                  <TableCell>{getPlanType(subscription.planId)}</TableCell>

                  {/* Start Date column */}
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      {formatDate(subscription.startDate)}
                    </div>
                  </TableCell>

                  {/* End Date column */}
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      {formatDate(subscription.endDate)}
                    </div>
                  </TableCell>

                  {/* Status column */}
                  <TableCell>{getStatusBadge(subscription.status)}</TableCell>

                  {/* Created At column */}
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4 text-gray-500" />
                      {formatDateTime(subscription.createdAt)}
                    </div>
                  </TableCell>

                  {/* Actions column */}
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {subscription.status !== SubscriptionStatus.CANCELLED && (
                        <>
                          <Select
                            onValueChange={(value) =>
                              openStatusChangeDialog(subscription, value as SubscriptionStatus)
                            }
                          >
                            <SelectTrigger className="w-[120px]">
                              <SelectValue placeholder={t("subscription.changeStatus")} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value={SubscriptionStatus.ACTIVE}>
                                {t("subscription.status.active")}
                              </SelectItem>
                              <SelectItem value={SubscriptionStatus.EXPIRED}>
                                {t("subscription.status.expired")}
                              </SelectItem>
                              <SelectItem value={SubscriptionStatus.PAID}>
                                {t("subscription.status.paid")}
                              </SelectItem>
                              <SelectItem value={SubscriptionStatus.INACTIVE}>
                                {t("subscription.status.inactive")}
                              </SelectItem>
                            </SelectContent>
                          </Select>

                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => openCancelDialog(subscription)}
                          >
                            <X className="h-4 w-4 mr-1" />
                            {t("subscription.cancel")}
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <AlertDialog open={isConfirmDialogOpen} onOpenChange={setIsConfirmDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {actionType === "cancel" ? t("subscription.confirmCancel") : t("subscription.confirmStatusChange")}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {actionType === "cancel"
                ? t("subscription.cancelWarning")
                : t("subscription.statusChangeWarning", {
                    status: t(`subscription.status.${newStatus.toLowerCase()}`),
                  })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmAction}>
              {actionType === "cancel" ? t("subscription.confirmCancelAction") : t("subscription.confirmUpdate")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}