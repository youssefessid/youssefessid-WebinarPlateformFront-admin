"use client"

import { useEffect, useState } from "react"
import { useClientStore } from "@/store/clientStore"
import type { Client } from "@/types/Client"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/contexts/LanguageContext"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Edit, ArrowLeft, Globe, Briefcase } from "lucide-react"
import Link from "next/link"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

interface ClientDetailProps {
  clientId: number
}

export default function ClientDetail({ clientId }: ClientDetailProps) {
  const { getClientById, isLoading } = useClientStore()
  const [client, setClient] = useState<Client | null>(null)
  const router = useRouter()
  const { t } = useLanguage()

  useEffect(() => {
    const fetchedClient = getClientById(clientId)
    if (fetchedClient) {
      setClient(fetchedClient)
    } else {
      router.push("/admin/client-management")
    }
  }, [clientId, getClientById, router])

  if (isLoading || !client) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  // Function to get the first letter of client name for avatar fallback
  const getNameInitial = (name: string) => {
    return name.charAt(0).toUpperCase()
  }

  // Function to format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={() => router.push("/admin/client-management")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t("client.backToList")}
        </Button>
        <Link href={`/admin/client-management/${clientId}/edit`}>
          <Button>
            <Edit className="mr-2 h-4 w-4" />
            {t("client.edit")}
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center">
            <Avatar className="h-16 w-16 mr-4">
              {client.logoUrl ? (
                <AvatarImage src={client.logoUrl || "/placeholder.svg"} alt={client.name} />
              ) : (
                <AvatarFallback className="text-xl">{getNameInitial(client.name)}</AvatarFallback>
              )}
            </Avatar>
            <div>
              <CardTitle className="text-xl">{client.name}</CardTitle>
              <CardDescription>{client.industry || t("client.notSpecified")}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="text-lg font-medium mb-2">{t("client.about")}</h3>
            <p className="text-muted-foreground">{client.description || t("client.noDescriptionProvided")}</p>
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-medium mb-2">{t("client.details")}</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center">
                <Briefcase className="h-5 w-5 mr-2 text-muted-foreground" />
                <span className="font-medium mr-2">{t("client.industry")}:</span>
                <span>{client.industry || t("client.notSpecified")}</span>
              </div>

              <div className="flex items-center">
                <Globe className="h-5 w-5 mr-2 text-muted-foreground" />
                <span className="font-medium mr-2">{t("client.website")}:</span>
                {client.websiteUrl ? (
                  <a
                    href={client.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    {client.websiteUrl}
                  </a>
                ) : (
                  <span>{t("client.notSpecified")}</span>
                )}
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-medium mb-2">{t("client.subscriptions")}</h3>
            {client.subscriptions && client.subscriptions.length > 0 ? (
              <div className="space-y-3">
                {client.subscriptions.map((subscription) => (
                  <Card key={subscription.id} className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">Plan ID: {subscription.planId}</div>
                        <div className="text-sm text-muted-foreground">
                          {formatDate(subscription.startDate)} - {formatDate(subscription.endDate)}
                        </div>
                      </div>
                      <Badge
                        className={
                          subscription.status === "ACTIVE"
                            ? "bg-green-100 text-green-800"
                            : subscription.status === "EXPIRED"
                              ? "bg-red-100 text-red-800"
                              : subscription.status === "CANCELLED"
                                ? "bg-amber-100 text-amber-800"
                                : "bg-blue-100 text-blue-800"
                        }
                      >
                        {subscription.status}
                      </Badge>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-muted-foreground py-4 text-center bg-gray-50 rounded-md">
                {t("client.noSubscriptions")}
              </div>
            )}
          </div>

          <Separator />

          <div>
            <h3 className="text-lg font-medium mb-2">{t("client.teamMembers")}</h3>
            {client.teamMembers && client.teamMembers.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {client.teamMembers.map((member) => (
                  <Card key={member.id} className="p-4">
                    <div className="flex items-center">
                      <Avatar className="h-10 w-10 mr-3">
                        <AvatarFallback>{`${member.firstName.charAt(0)}${member.lastName.charAt(0)}`}</AvatarFallback>
                      </Avatar>
                      <div>
                        <div className="font-medium">
                          {member.firstName} {member.lastName}
                        </div>
                        <div className="text-sm text-muted-foreground">{member.role}</div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-muted-foreground py-4 text-center bg-gray-50 rounded-md">
                {t("client.noTeamMembers")}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
