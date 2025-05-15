import type { Metadata } from "next"
import { AdministratorsTable } from "@/components/administrators/administrators-table"

export const metadata: Metadata = {
  title: "Client Administrators - Webinova",
  description: "Manage client administrators in Webinova",
}

export default function AdministratorsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Client Administrators</h1>
      <AdministratorsTable />
    </div>
  )
}
