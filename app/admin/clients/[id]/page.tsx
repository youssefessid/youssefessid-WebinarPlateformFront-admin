import type { Metadata } from "next"
import { ClientDetails } from "@/components/clients/client-details"
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"

export const metadata: Metadata = {
  title: "Client Details",
  description: "View and manage client details",
}

export default function ClientDetailsPage({ params }: { params: { id: string } }) {
  return (
    <div className="container mx-auto py-6">
      <Suspense fallback={<ClientDetailsSkeleton />}>
        <ClientDetails id={params.id} />
      </Suspense>
    </div>
  )
}

function ClientDetailsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="h-9 w-9 rounded" />
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-24" />
          <Skeleton className="h-9 w-24" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Skeleton className="h-[600px] lg:col-span-1" />
        <div className="lg:col-span-2 space-y-6">
          <Skeleton className="h-[100px]" />
          <Skeleton className="h-[400px]" />
        </div>
      </div>
    </div>
  )
}
