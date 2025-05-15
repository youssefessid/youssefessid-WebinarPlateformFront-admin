import type { Metadata } from "next"
import { PlatformAdministratorsTable } from "@/components/platform-administrators/platform-administrators-table"

export const metadata: Metadata = {
  title: "Platform Administrators - Webinova",
  description: "Manage platform administrators in Webinova",
}

export default function PlatformAdministratorsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Platform Administrators</h1>
      <PlatformAdministratorsTable />
    </div>
  )
}
