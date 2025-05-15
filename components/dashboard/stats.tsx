"use client"

import { useEffect, useState } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Calendar, CreditCard, BarChart, Loader2, TrendingUp, TrendingDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { getClients } from "@/services/client-service"
import { getUsers } from "@/services/user-service"
import { getSubscriptions } from "@/services/subscription-service"
import { motion, AnimatePresence } from "framer-motion"

interface DashboardStatsProps {
  className?: string
}

export function DashboardStats({ className }: DashboardStatsProps) {
  const { t } = useLanguage()
  const [isLoading, setIsLoading] = useState(true)
  const [clientCount, setClientCount] = useState(0)
  const [adminCount, setAdminCount] = useState(0)
  const [activeSubscriptionCount, setActiveSubscriptionCount] = useState(0)
  const [webinarCount, setWebinarCount] = useState(0)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true)
      setError(null)

      try {
        const [clients, users, subscriptions] = await Promise.all([getClients(), getUsers(), getSubscriptions()])

        setClientCount(clients.length)

        const platformAdmins = users.filter(
          (user) => user.role === "ADMIN" || user.role === "Participant" || user.role === "Client",
        )
        setAdminCount(platformAdmins.length)

        const activeSubscriptions = subscriptions.filter((sub) => sub.status === "ACTIVE")
        setActiveSubscriptionCount(activeSubscriptions.length)

        setWebinarCount(Math.floor(Math.random() * 100) + 500)
      } catch (error) {
        console.error("Error fetching dashboard data:", error)
        setError("Failed to load dashboard data. Please try again later.")
      } finally {
        setIsLoading(false)
      }
    }

    fetchData()
  }, [])


  const stats = [
    {
      title: "dashboard.totalClients",
      value: clientCount,
      icon: Users,
      change: "+2.5%",
      changeType: "positive",
      subtitle: "Total clients",
      trend: [35, 40, 30, 50, 32, 45, 55, 60, 48, 52, 53, 60],
    },
    {
      title: "dashboard.totalWebinars",
      value: webinarCount,
      icon: Calendar,
      change: "+18.2%",
      changeType: "positive",
      subtitle: "Total webinars",
      trend: [25, 30, 40, 50, 60, 55, 65, 75, 70, 85, 90, 100],
    },
    {
      title: "dashboard.activeSubscriptions",
      value: activeSubscriptionCount,
      icon: CreditCard,
      change: activeSubscriptionCount > 15 ? "+3.1%" : "-3.1%",
      changeType: activeSubscriptionCount > 15 ? "positive" : "negative",
      subtitle: "Active subscriptions",
      trend: [45, 40, 35, 30, 32, 30, 28, 30, 32, 28, 25, 24],
    },
    {
      title: "dashboard.totalUsers",
      value: adminCount,
      icon: BarChart,
      change: "+12.4%",
      changeType: "positive",
      subtitle: "Platform administrators",
      trend: [8, 10, 12, 15, 14, 16, 18, 20, 22, 24, 25, 26],
    },
  ]
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: "spring", stiffness: 300, damping: 24 },
    },
  }

  if (error) {
    return (
      <div className={cn("rounded-lg border bg-card p-8 text-center", className)}>
        <p className="text-destructive">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-md bg-primary px-4 py-2 text-primary-foreground hover:bg-primary/90"
        >
          Retry
        </button>
      </div>
    )
  }

  return (
    <motion.div
      className={cn("grid gap-4 md:grid-cols-2 lg:grid-cols-4", className)}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      <AnimatePresence>
        {isLoading ? (
          <>
            {[1, 2, 3, 4].map((i) => (
              <motion.div
                key={`skeleton-${i}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-card rounded-lg border p-6 flex items-center justify-center"
              >
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
              </motion.div>
            ))}
          </>
        ) : (
          <>
            {stats.map((stat, index) => (
              <motion.div
                key={stat.title}
                variants={itemVariants}
                whileHover={{
                  scale: 1.03,
                  boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
                  transition: { duration: 0.2 },
                }}
              >
                <Card className="overflow-hidden h-full border-l-4 border-l-primary">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium">{t(stat.title)}</CardTitle>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.3 + index * 0.1, type: "spring" }}
                      className={cn(
                        "p-1.5 rounded-full",
                        stat.changeType === "positive"
                          ? "bg-green-50 dark:bg-green-950/50"
                          : "bg-red-50 dark:bg-red-950/50",
                      )}
                    >
                      <stat.icon
                        className={cn("h-4 w-4", stat.changeType === "positive" ? "text-green-500" : "text-red-500")}
                      />
                    </motion.div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-baseline gap-2">
                      <motion.div
                        className="text-2xl font-bold"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + index * 0.1 }}
                        key={stat.value}
                      >
                        <CountAnimation value={stat.value} />
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.5 + index * 0.1 }}
                        className={cn(
                          "flex items-center text-xs",
                          stat.changeType === "positive" ? "text-green-500" : "text-red-500",
                        )}
                      >
                        {stat.changeType === "positive" ? (
                          <TrendingUp className="h-3 w-3 mr-1" />
                        ) : (
                          <TrendingDown className="h-3 w-3 mr-1" />
                        )}
                        {stat.change}
                      </motion.div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">{stat.subtitle}</p>

                    {}
                    <motion.div
                      className="h-8 mt-2"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                    >
                      <div className="flex items-end h-full gap-[2px]">
                        {stat.trend.map((value, i) => (
                          <motion.div
                            key={i}
                            className={cn(
                              "w-full rounded-sm",
                              stat.changeType === "positive" ? "bg-green-500/20" : "bg-red-500/20",
                            )}
                            style={{
                              height: `${(value / Math.max(...stat.trend)) * 100}%`,
                            }}
                            initial={{ height: 0 }}
                            animate={{ height: `${(value / Math.max(...stat.trend)) * 100}%` }}
                            transition={{ delay: 0.7 + index * 0.1 + i * 0.03, duration: 0.5 }}
                          ></motion.div>
                        ))}
                      </div>
                    </motion.div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </>
        )}
      </AnimatePresence>
    </motion.div>
  )
}

function CountAnimation({ value }: { value: number }) {
  const [count, setCount] = useState(0)

  useEffect(() => {
    let start = 0
    const end = value
    const duration = 1500
    const increment = end / (duration / 16)

    if (end === 0) {
      setCount(0)
      return
    }

    const timer = setInterval(() => {
      start += increment
      setCount(Math.floor(start))
      if (start >= end) {
        setCount(end)
        clearInterval(timer)
      }
    }, 16)

    return () => {
      clearInterval(timer)
    }
  }, [value])

  return <>{count.toLocaleString()}</>
}
