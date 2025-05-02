import { PageHeader } from "@/components/layout/page-header"
import { PageContainer } from "@/components/layout/page-container"
import { SubscriptionList } from "@/components/subscriptions/subscription-list"

export default function SubscriptionsPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Subscription Management"
        description="Manage client subscriptions and their status"
        i18nTitle="subscription.management"
        i18nDescription="subscription.manageYourSubscriptions"
      />
      <SubscriptionList />
    </PageContainer>
  )
}
