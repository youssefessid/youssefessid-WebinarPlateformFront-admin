import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { PageContainer } from "@/components/layout/page-container"
import { PageHeader } from "@/components/layout/page-header"

export default function Loading() {
  return (
    <PageContainer>
      <PageHeader
        title="Subscription Management"
        description="Manage client subscriptions and their status"
        i18nTitle="subscription.management"
        i18nDescription="subscription.manageYourSubscriptions"
      />
      <div className="flex justify-center items-center h-64">
        <LoadingSpinner />
      </div>
    </PageContainer>
  )
}
