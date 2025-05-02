import AddClientForm from "@/components/clients/add-client-form"
import { PageHeader } from "@/components/layout/page-header"
import { PageContainer } from "@/components/layout/page-container"

export default function AddClientPage() {
  return (
    <PageContainer>
      <PageHeader heading="Add New Client" subheading="Create a new client with or without a subscription plan" />
      <AddClientForm />
    </PageContainer>
  )
}
