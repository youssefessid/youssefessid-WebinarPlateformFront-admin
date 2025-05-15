import type { Metadata } from "next"
import { ClientsTable } from "@/components/clients/clients-table"

export const metadata: Metadata = {
  title: "Client Management",
  description: "Manage your clients",
}

export default function ClientsPage() {
  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Clients</h1>
      </div>
      <ClientsTable />
    </div>
  )
}
