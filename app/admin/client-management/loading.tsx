import { LoadingSpinner } from "@/components/ui/loading-spinner"

export default function Loading() {
  return (
    <div className="flex items-center justify-center h-screen">
      <LoadingSpinner size={12} text="Loading client management..." />
    </div>
  )
}
