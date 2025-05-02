import ClientList from "@/components/clients/client-list"
import { PageHeader } from "@/components/layout/page-header"
import { PageContainer } from "@/components/layout/page-container"

export default function ClientManagementPage() {
  return (
    <PageContainer>
      <PageHeader heading="Client Management" subheading="Manage your clients and their subscriptions" />
      <ClientList />
    </PageContainer>
  )
}
