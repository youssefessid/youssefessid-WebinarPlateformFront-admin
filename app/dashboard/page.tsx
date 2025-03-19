"use client"

import { useEffect, useState } from "react"
import { DashboardStats } from "@/components/dashboard/stats/dashboard-stats"
import { RecentActivity } from "@/components/dashboard/activity/recent-activity"
import { WelcomeBanner } from "@/components/dashboard/banner/welcome-banner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card } from "@/components/ui/card"
import { useLanguage } from "@/contexts/LanguageContext"
import { useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"

export default function DashboardPage() {
  const { t } = useLanguage()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // Check if the user is logged in
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true"

    if (!isLoggedIn) {
      // Redirect to login if not authenticated
      router.push("/login")
    } else {
      setIsAuthenticated(true)
    }

    setIsLoading(false)
  }, [router])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Chargement...</p>
        </div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return null // Don't render anything while redirecting
  }

  return (
    <>
      <WelcomeBanner />
      <main className="container mx-auto py-6 px-4 md:px-6 space-y-8">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-card dark:bg-gray-800/50 border dark:border-gray-800">
            <TabsTrigger value="overview">{t("tabs.overview")}</TabsTrigger>
            <TabsTrigger value="activity">{t("tabs.activity")}</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <DashboardStats />
          </TabsContent>

          <TabsContent value="activity">
            <Card className="p-6">
              <RecentActivity />
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </>
  )
}

