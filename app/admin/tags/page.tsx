import type { Metadata } from "next"
import { TagsTable } from "@/components/tags/tags-table"

export const metadata: Metadata = {
  title: "Tags - Webinova",
  description: "Manage tags in Webinova",
}

export default function TagsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Tags</h1>
      <TagsTable />
    </div>
  )
}
