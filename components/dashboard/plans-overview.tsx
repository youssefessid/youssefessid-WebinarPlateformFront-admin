"use client"

import { useEffect, useState, useRef } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { getPlans } from "@/services/plan-service"
import { getSubscriptions } from "@/services/subscription-service"
import { Loader2, Package, CreditCard, Users, TrendingUp, RefreshCw } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"

interface PlansOverviewProps {
  className?: string
}

export function PlansOverview({ className }: PlansOverviewProps) {
  const { t } = useLanguage()
  const [isLoading, setIsLoading] = useState(true)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [plansData, setPlansData] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const chartRef = useRef<any>(null)

  const planDistributionChartRef = useRef<HTMLCanvasElement>(null)

  const fetchPlansData = async (isRefresh = false) => {
    if (isRefresh) {
      setIsRefreshing(true)
    } else {
      setIsLoading(true)
    }

    setError(null)

    try {
      const [plans, subscriptions] = await Promise.all([getPlans(), getSubscriptions()])

      const planTypes = {
        BASIC: { name: "BASIC", color: "rgba(249, 115, 22, 0.7)" },
        PRO: { name: "PRO", color: "rgba(16, 185, 129, 0.7)" },
        ENTERPRISE: { name: "ENTERPRISE", color: "rgba(59, 130, 246, 0.7)" },
      }

      const totalPlans = plans.length
      const activePlans = plans.filter((plan) => plan.isActive).length || totalPlans

      const subscriptionsPerPlan = {
        BASIC: 0,
        PRO: 0,
        ENTERPRISE: 0,
      }

      const planPrices = {
        BASIC: 9.99,
        PRO: 19.99,
        ENTERPRISE: 49.99,
      }


      if (plans.length > 0) {
        plans.forEach((plan) => {
          const planType = plan.planType || plan.name?.toUpperCase() || "BASIC"
          if (planType in subscriptionsPerPlan) {
            planPrices[planType] = plan.price || plan.monthlyPrice || planPrices[planType]
          }
        })


        subscriptions.forEach((subscription) => {
          const plan = plans.find((p) => p.id?.toString() === subscription.planId?.toString())
          if (plan) {
            const planType = plan.planType || plan.name?.toUpperCase() || "BASIC"
            if (planType in subscriptionsPerPlan) {
              subscriptionsPerPlan[planType]++
            }
          }
        })
      }


      const totalRevenue = Object.entries(subscriptionsPerPlan).reduce((sum, [planType, count]) => {
        return sum + (planPrices[planType] || 0) * count
      }, 0)


      const topPlans = Object.entries(subscriptionsPerPlan)
        .map(([planType, count]) => ({
          id: planType,
          name: planType,
          count,
          price: planPrices[planType] || 0,
        }))
        .sort((a, b) => b.count - a.count)

      const totalSubscriptions = Object.values(subscriptionsPerPlan).reduce((a, b) => a + b, 0)

      setPlansData({
        totalPlans,
        activePlans,
        subscriptionsPerPlan,
        planTypes,
        planPrices,
        totalRevenue,
        topPlans,
        totalSubscriptions,
      })
    } catch (error) {
      console.error("Error fetching plans data:", error)
      setError("Failed to load plans data. Please try again.")
    } finally {
      setIsLoading(false)
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    fetchPlansData()

    return () => {
      if (chartRef.current) {
        chartRef.current.destroy()
        chartRef.current = null
      }
    }
  }, [])

  useEffect(() => {
    if (typeof window === "undefined" || isLoading || !plansData || !planDistributionChartRef.current) return

    if (chartRef.current) {
      chartRef.current.destroy()
      chartRef.current = null
    }

    const loadPlanChart = async () => {
      try {
        const { Chart, registerables } = await import("chart.js")
        Chart.register(...registerables)

        const ctx = planDistributionChartRef.current.getContext("2d")
        if (ctx) {
          const planTypes = Object.keys(plansData.subscriptionsPerPlan)

          if (planTypes.length === 0) {
            ctx.font = "14px Arial"
            ctx.fillStyle = "#6b7280"
            ctx.textAlign = "center"
            ctx.fillText("No subscription data available", ctx.canvas.width / 2, ctx.canvas.height / 2)
            return
          }

          const planCounts = planTypes.map((type) => plansData.subscriptionsPerPlan[type])
          const planLabels = planTypes

          const colors = planTypes.map((type) => {
            if (type === "BASIC") return "rgba(249, 115, 22, 0.7)" 
            if (type === "PRO") return "rgba(16, 185, 129, 0.7)" 
            if (type === "ENTERPRISE") return "rgba(59, 130, 246, 0.7)" 
            return "rgba(139, 92, 246, 0.7)" 
          })

          const newChart = new Chart(ctx, {
            type: "pie",
            data: {
              labels: planLabels,
              datasets: [
                {
                  data: planCounts,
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
                    label: (context) => {
                      const label = context.label || ""
                      const value = context.raw || 0
                      const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0)
                      const percentage = Math.round((value / total) * 100)
                      return `${label}: ${value} (${percentage}%)`
                    },
                  },
                },
              },
            },
          })

          chartRef.current = newChart
        }
      } catch (error) {
        console.error("Error creating plan chart:", error)
      }
    }

    loadPlanChart()
  }, [isLoading, plansData])

  const handleRefresh = () => {
    fetchPlansData(true)
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1, transition: { duration: 0.5 } },
  }

  const statItems = plansData
    ? [
        {
          title: t("plans.totalPlans"),
          value: plansData.totalPlans,
          icon: Package,
          color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
        },
        {
          title: t("plans.activePlans"),
          value: plansData.activePlans,
          icon: TrendingUp,
          color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
        },
        {
          title: t("plans.subscriptions"),
          value: plansData.totalSubscriptions,
          icon: Users,
          color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
        },
        {
          title: t("plans.monthly"),
          value: `$${plansData.totalRevenue.toLocaleString()}`,
          icon: CreditCard,
          color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400",
        },
      ]
    : []

  return (
    <Card className={className}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>{t("plans.overview")}</CardTitle>
          <CardDescription>{t("plans.description")}</CardDescription>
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
              <Button variant="outline" size="sm" onClick={handleRefresh}>
                Try Again
              </Button>
            </div>
          </div>
        ) : isLoading ? (
          <div className="h-[300px] flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <motion.div className="space-y-6" variants={containerVariants} initial="hidden" animate="show">
            <motion.div className="grid grid-cols-2 gap-3" variants={containerVariants}>
              {statItems.map((item) => (
                <motion.div
                  key={item.title}
                  className="flex flex-col items-center justify-center p-3 rounded-lg border"
                  variants={itemVariants}
                  whileHover={{ scale: 1.03, transition: { duration: 0.2 } }}
                >
                  <div className={cn("p-2 rounded-full mb-2", item.color)}>
                    <item.icon className="h-4 w-4" />
                  </div>
                  <div className="text-xl font-bold">{item.value}</div>
                  <div className="text-xs text-muted-foreground">{item.title}</div>
                </motion.div>
              ))}
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <motion.div variants={itemVariants} className="space-y-4">
                <h3 className="text-sm font-medium">{t("plans.distrubtion")}</h3>
                <div className="h-[180px] bg-card/50 rounded-md p-2">
                  <canvas ref={planDistributionChartRef} />
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-4">
                <h3 className="text-sm font-medium">{t("plans.topPlans")}</h3>
                <div className="space-y-3">
                  {plansData?.topPlans?.length > 0 ? (
                    plansData.topPlans.map((plan: any, index: number) => (
                      <div key={plan.id} className="space-y-1">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-medium">{plan.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {plan.count} {plan.count === 1 ? "subscription" : "subscriptions"}
                            </Badge>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {Math.round((plan.count / (plansData.totalSubscriptions || 1)) * 100)}%
                          </span>
                        </div>
                        <Progress
                          value={(plan.count / (plansData.totalSubscriptions || 1)) * 100}
                          className="h-2"
                          indicatorClassName={
                            plan.name === "ENTERPRISE"
                              ? "bg-blue-500"
                              : plan.name === "PRO"
                                ? "bg-green-500"
                                : "bg-orange-500"
                          }
                        />
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8 text-sm text-muted-foreground">{t("plans.noActive")}</div>
                  )}
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  )
}
