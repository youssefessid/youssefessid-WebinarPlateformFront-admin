import type { Metadata } from "next"
import { DashboardCharts } from "@/components/dashboard/charts"
import { DashboardStats } from "@/components/dashboard/stats"
import { PlansOverview } from "@/components/dashboard/plans-overview"
import { WelcomeBanner } from "@/components/dashboard/welcome-banner"
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Dashboard - Webinova",
  description: "Webinova admin dashboard with real-time statistics",
}

export default function DashboardPage() {
  return (
    <div className="space-y-6 p-6">
      <WelcomeBanner />

      <Suspense fallback={<StatsSkeletons />}>
        <DashboardStats />
      </Suspense>

      <div className="grid gap-6 lg:grid-cols-2">
        <Suspense fallback={<CardSkeleton className="min-h-[400px]" />}>
          <DashboardCharts />
        </Suspense>

        <Suspense fallback={<CardSkeleton className="min-h-[400px]" />}>
          <PlansOverview />
        </Suspense>
      </div>
    </div>
  )
}

function StatsSkeletons() {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {[...Array(4)].map((_, i) => (
        <Skeleton key={i} className="h-[120px] rounded-lg" />
      ))}
    </div>
  )
}

function CardSkeleton({ className }: { className?: string }) {
  return <Skeleton className={className} />
}
