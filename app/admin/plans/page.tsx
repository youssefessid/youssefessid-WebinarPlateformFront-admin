import type { Metadata } from "next"
import { PlansGrid } from "@/components/plans/plans-grid"

export const metadata: Metadata = {
  title: "Plans - Webinova",
  description: "Manage plans in Webinova",
}

export default function PlansPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold tracking-tight">Plans</h1>
      <PlansGrid />
    </div>
  )
}
