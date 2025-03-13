"use client"

import { DashboardStats } from "@/components/dashboard/stats/dashboard-stats"
import { AuthCheck } from "@/components/auth/guards/auth-check"
import { RecentActivity } from "@/components/dashboard/activity/recent-activity"
import { WelcomeBanner } from "@/components/dashboard/banner/welcome-banner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Card } from "@/components/ui/card"
import { useLanguage } from "@/contexts/LanguageContext"

export function DashboardPage() {
  const { t } = useLanguage()

  return (
    <>
      <AuthCheck />
      <WelcomeBanner />
      <div className="container mx-auto py-6 px-4 md:px-6 space-y-8">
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
      </div>
    </>
  )
}

