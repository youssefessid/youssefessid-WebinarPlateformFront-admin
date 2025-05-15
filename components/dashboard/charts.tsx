"use client"

import { useEffect, useRef, useState } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { getUsers } from "@/services/user-service"
import { getSubscriptions } from "@/services/subscription-service"
import { getClients } from "@/services/client-service"
import { Loader2, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import type { TooltipItem } from "chart.js" // Import Chart.js types

interface DashboardChartsProps {
  className?: string
}

export function DashboardCharts({ className }: DashboardChartsProps) {
  const { t } = useLanguage()
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [chartData, setChartData] = useState<any>(null)
  const [activeCharts, setActiveCharts] = useState<any[]>([])

  const userGrowthChartRef = useRef<HTMLCanvasElement>(null)
  const userRolesChartRef = useRef<HTMLCanvasElement>(null)
  const clientGrowthChartRef = useRef<HTMLCanvasElement>(null)
  const subscriptionChartRef = useRef<HTMLCanvasElement>(null)

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) {
      setIsRefreshing(true)
    } else {
      setIsLoading(true)
    }

    setError(null)

    try {
      const [users, clients, subscriptions] = await Promise.all([getUsers(), getClients(), getSubscriptions()])

      const usersByMonth = Array(12).fill(0)

      const usersByRole: Record<string, number> = {
        ADMIN: 0,
        Client: 0,
        Participant: 0,
      }

      users.forEach((user) => {
        const role = user.role || "unknown"

        if (role in usersByRole) {
          usersByRole[role]++
        } else {
          usersByRole[role] = (usersByRole[role] || 0) + 1
        }

        const creationMonth = new Date(Date.now()).getMonth()
        usersByMonth[creationMonth]++
      })

      const clientsByMonth = Array(12).fill(0)
      clients.forEach((client) => {
        const creationMonth = new Date(Date.now()).getMonth()
        clientsByMonth[creationMonth]++
      })

      const subscriptionsByMonth = Array(12).fill(0)
      const subscriptionsByStatus: Record<string, number> = {}

      subscriptions.forEach((subscription) => {
        const status = subscription.status || "unknown"
        subscriptionsByStatus[status] = (subscriptionsByStatus[status] || 0) + 1

        const creationMonth = new Date(subscription.startDate || Date.now()).getMonth()
        subscriptionsByMonth[creationMonth]++
      })

      setChartData({
        users: {
          byMonth: usersByMonth,
          byRole: usersByRole,
          total: users.length,
        },
        clients: {
          byMonth: clientsByMonth,
          total: clients.length,
        },
        subscriptions: {
          byMonth: subscriptionsByMonth,
          byStatus: subscriptionsByStatus,
          total: subscriptions.length,
        },
      })
    } catch (error) {
      console.error("Error fetching chart data:", error)
      setError("Failed to load chart data. Please try again.")
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    fetchData()

    return () => {
      activeCharts.forEach((chart) => chart.destroy())
    }
  }, [])

  useEffect(() => {
    if (!chartData || isLoading) return

    activeCharts.forEach((chart) => chart.destroy())
    setActiveCharts([])

    const initializeCharts = async () => {
      try {
        const { Chart, registerables } = await import("chart.js")
        Chart.register(...registerables)

        const newCharts = []

        if (userGrowthChartRef.current) {
          const ctx = userGrowthChartRef.current.getContext("2d")
          if (ctx) {
            const chart = new Chart(ctx, {
              type: "line",
              data: {
                labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
                datasets: [
                  {
                    label: "New Users",
                    data: chartData.users.byMonth,
                    borderColor: "rgb(59, 130, 246)",
                    backgroundColor: "rgba(59, 130, 246, 0.1)",
                    tension: 0.3,
                    fill: true,
                  },
                ],
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "top",
                  },
                  tooltip: {
                    mode: "index",
                    intersect: false,
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      precision: 0,
                    },
                  },
                },
                interaction: {
                  mode: "nearest",
                  axis: "x",
                  intersect: false,
                },
              },
            })
            newCharts.push(chart)
          }
        }

        if (userRolesChartRef.current) {
          const ctx = userRolesChartRef.current.getContext("2d")
          if (ctx) {
            const roles = Object.keys(chartData.users.byRole)
            const roleCounts = Object.values(chartData.users.byRole)
            const roleColors = {
              ADMIN: "rgba(59, 130, 246, 0.7)", // Blue
              Client: "rgba(16, 185, 129, 0.7)", // Green
              Participant: "rgba(249, 115, 22, 0.7)", // Orange
            }

            const colors = roles.map(
              (role) => roleColors[role as keyof typeof roleColors] || "rgba(156, 163, 175, 0.7)", // Gray fallback
            )

            const chart = new Chart(ctx, {
              type: "doughnut",
              data: {
                labels: roles.map((role) => role),
                datasets: [
                  {
                    data: roleCounts,
                    backgroundColor: colors,
                    borderWidth: 1,
                  },
                ],
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "right",
                    labels: {
                      boxWidth: 12,
                      font: {
                        size: 11,
                      },
                    },
                  },
                  tooltip: {
                    callbacks: {
                      label: (context: TooltipItem<"doughnut">) => {
                        const label = context.label || ""
                        const value = context.raw as number // Explicitly cast as number
                        const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0)
                        const percentage = Math.round((value / total) * 100)
                        return `${label}: ${value} (${percentage}%)`
                      },
                    },
                  },
                },
              },
            })
            newCharts.push(chart)
          }
        }

        if (clientGrowthChartRef.current) {
          const ctx = clientGrowthChartRef.current.getContext("2d")
          if (ctx) {
            const chart = new Chart(ctx, {
              type: "bar",
              data: {
                labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
                datasets: [
                  {
                    label: "New Clients",
                    data: chartData.clients.byMonth,
                    backgroundColor: "rgba(16, 185, 129, 0.7)",
                    borderRadius: 4,
                  },
                ],
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "top",
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      precision: 0,
                    },
                  },
                },
              },
            })
            newCharts.push(chart)
          }
        }

        if (subscriptionChartRef.current) {
          const ctx = subscriptionChartRef.current.getContext("2d")
          if (ctx) {
            const chart = new Chart(ctx, {
              type: "line",
              data: {
                labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
                datasets: [
                  {
                    label: "New Subscriptions",
                    data: chartData.subscriptions.byMonth,
                    borderColor: "rgb(249, 115, 22)",
                    backgroundColor: "rgba(249, 115, 22, 0.1)",
                    tension: 0.3,
                    fill: true,
                  },
                ],
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "top",
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    ticks: {
                      precision: 0,
                    },
                  },
                },
              },
            })
            newCharts.push(chart)
          }
        }

        setActiveCharts(newCharts)
      } catch (error) {
        console.error("Error initializing charts:", error)
        setError("Failed to initialize charts. Please refresh the page.")
      }
    }

    initializeCharts()
  }, [chartData, isLoading])

  const handleRefresh = () => {
    fetchData(true)
  }

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>{t("dashboard.statistics")}</CardTitle>
          <CardDescription>{t("dashboard.platformStatistics")}</CardDescription>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isLoading || isRefreshing}
          className="h-8 gap-1"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")} />
          <span className="sr-only md:not-sr-only md:inline-block">{t("common.refresh")}</span>
        </Button>
      </CardHeader>
      <CardContent>
        {error ? (
          <div className="flex h-[300px] items-center justify-center">
            <div className="text-center">
              <p className="text-sm text-destructive mb-2">{error}</p>
            </div>
          </div>
        ) : isLoading ? (
          <div className="flex h-[300px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <Tabs defaultValue="users" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="users">{t("dashboard.usersAndClients")}</TabsTrigger>
              <TabsTrigger value="subscriptions">{t("dashboard.subscriptions")}</TabsTrigger>
            </TabsList>

            <TabsContent value="users" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <motion.div
                  className="space-y-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                >
                  <h3 className="text-sm font-medium">{t("dashboard.userGrowthChart")}</h3>
                  <div className="h-[200px] bg-card rounded-md p-2">
                    <canvas ref={userGrowthChartRef} />
                  </div>
                </motion.div>

                <motion.div
                  className="space-y-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                >
                  <h3 className="text-sm font-medium">{t("dashboard.userrole")}</h3>
                  <div className="h-[200px] bg-card rounded-md p-2">
                    <canvas ref={userRolesChartRef} />
                  </div>
                </motion.div>

                <motion.div
                  className="space-y-2 md:col-span-2"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                >
                  <h3 className="text-sm font-medium">{t("dashboard.clientgrowth")}</h3>
                  <div className="h-[200px] bg-card rounded-md p-2">
                    <canvas ref={clientGrowthChartRef} />
                  </div>
                </motion.div>
              </div>
            </TabsContent>

            <TabsContent value="subscriptions">
              <motion.div
                className="space-y-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <h3 className="text-sm font-medium">{t("dashboard.evolutiondesinscri")}</h3>
                <div className="h-[300px] bg-card rounded-md p-2">
                  <canvas ref={subscriptionChartRef} />
                </div>
              </motion.div>
            </TabsContent>
          </Tabs>
        )}
      </CardContent>
    </Card>
  )
}