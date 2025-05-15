import type { Metadata } from "next"
import { SubcategoriesTable } from "@/components/subcategories/subcategories-table"

export const metadata: Metadata = {
  title: "Subcategories - Webinova",
  description: "Manage subcategories in Webinova",
}

export default function SubcategoriesPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Subcategories</h1>
      <SubcategoriesTable />
    </div>
  )
}
