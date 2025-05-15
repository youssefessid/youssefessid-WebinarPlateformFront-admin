import type { Metadata } from "next"
import { SubscriptionsTable } from "@/components/subscriptions/subscriptions-table"

export const metadata: Metadata = {
  title: "Subscription Management",
  description: "Manage client subscriptions and their status",
}

export default function SubscriptionsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-50">Subscription Management</h1>
        <p className="text-muted-foreground">Manage client subscriptions and their status</p>
      </div>
      <SubscriptionsTable />
    </div>
  )
}
