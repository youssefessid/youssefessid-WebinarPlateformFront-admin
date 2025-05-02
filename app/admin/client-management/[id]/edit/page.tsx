"use client"

import { PageHeader } from "@/components/layout/page-header"
import { PageContainer } from "@/components/layout/page-container"
import EditClientForm from "@/components/clients/edit-client-form"

export default function EditClientPage({ params }: { params: { id: string } }) {
  const clientId = Number(params.id)

  return (
    <PageContainer>
      <PageHeader heading="Edit Client" subheading="Update client information" />
      <EditClientForm clientId={clientId} />
    </PageContainer>
  )
}
