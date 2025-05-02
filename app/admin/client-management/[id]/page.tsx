"use client"

import { useEffect, useState } from "react"
import { useClientStore } from "@/store/clientStore"
import { useRouter } from "next/navigation"
import { PageHeader } from "@/components/layout/page-header"
import { PageContainer } from "@/components/layout/page-container"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Edit, Globe, Users, Calendar } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { useLanguage } from "@/contexts/LanguageContext"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import type { Client } from "@/types/Client"

export default function ClientDetailPage({ params }: { params: { id: string } }) {
  const { getClientById, isLoading } = useClientStore()
  const [client, setClient] = useState<Client | null>(null)
  const router = useRouter()
  const { toast } = useToast()
  const { t } = useLanguage()
  const clientId = Number(params.id)

  useEffect(() => {
    const fetchClient = async () => {
      const clientData = await getClientById(clientId)
      if (clientData) {
        setClient(clientData)
      } else {
        toast({
          title: t("client.notFound"),
          description: t("client.notFoundMessage"),
          variant: "destructive",
        })
        router.push("/admin/client-management")
      }
    }

    fetchClient()
  }, [clientId, getClientById, router, toast, t])

  if (isLoading || !client) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size={8} text={t("client.loading")} />
      </div>
    )
  }

  return (
    <PageContainer>
      <PageHeader
        heading={client.name}
        subheading={client.industry || t("client.noIndustry")}
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => router.push("/admin/client-management")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t("common.back")}
            </Button>
            <Button onClick={() => router.push(`/admin/client-management/${client.id}/edit`)}>
              <Edit className="mr-2 h-4 w-4" />
              {t("common.edit")}
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>{t("client.details")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {client.description && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">{t("client.description")}</h3>
                <p className="mt-1">{client.description}</p>
              </div>
            )}

            {client.websiteUrl && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground">{t("client.website")}</h3>
                <a
                  href={client.websiteUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 flex items-center text-blue-600 hover:underline"
                >
                  <Globe className="mr-1 h-4 w-4" />
                  {client.websiteUrl}
                </a>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("client.subscriptions")}</CardTitle>
          </CardHeader>
          <CardContent>
            {client.subscriptions && client.subscriptions.length > 0 ? (
              <ul className="space-y-3">
                {client.subscriptions.map((subscription) => (
                  <li key={subscription.id} className="flex items-center justify-between border-b pb-2">
                    <div>
                      <p className="font-medium">Plan ID: {subscription.planId}</p>
                      <div className="flex items-center text-sm text-muted-foreground">
                        <Calendar className="mr-1 h-3 w-3" />
                        {new Date(subscription.startDate).toLocaleDateString()} -{" "}
                        {new Date(subscription.endDate).toLocaleDateString()}
                      </div>
                    </div>
                    <Badge variant={subscription.status === "ACTIVE" ? "default" : "secondary"}>
                      {subscription.status}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">{t("client.noSubscriptions")}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("client.teamMembers")}</CardTitle>
          </CardHeader>
          <CardContent>
            {client.teamMembers && client.teamMembers.length > 0 ? (
              <ul className="space-y-3">
                {client.teamMembers.map((member) => (
                  <li key={member.id} className="flex items-center border-b pb-2">
                    <Users className="mr-2 h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="font-medium">
                        {member.firstName} {member.lastName}
                      </p>
                      <p className="text-sm text-muted-foreground">{member.email}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">{t("client.noTeamMembers")}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("client.webinars")}</CardTitle>
          </CardHeader>
          <CardContent>
            {client.webinars && client.webinars.length > 0 ? (
              <ul className="space-y-3">
                {client.webinars.map((webinar) => (
                  <li key={webinar.id} className="border-b pb-2">
                    <p className="font-medium">{webinar.title}</p>
                    {webinar.description && <p className="text-sm text-muted-foreground">{webinar.description}</p>}
                    <div className="flex items-center text-sm text-muted-foreground mt-1">
                      <Calendar className="mr-1 h-3 w-3" />
                      {new Date(webinar.scheduledDate).toLocaleString()}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted-foreground">{t("client.noWebinars")}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  )
}
