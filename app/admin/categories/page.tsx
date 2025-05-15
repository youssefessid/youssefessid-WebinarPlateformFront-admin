import type { Metadata } from "next"
import { CategoriesTable } from "@/components/categories/categories-table"

export const metadata: Metadata = {
  title: "Categories - Webinova",
  description: "Manage categories in Webinova",
}

export default function CategoriesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Categories</h1>
      <CategoriesTable />
    </div>
  )
}
