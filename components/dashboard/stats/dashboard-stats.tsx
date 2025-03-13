"use client"

import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, UserPlus, UserCheck, UserX, TrendingUp, TrendingDown } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts"
import { useLanguage } from "@/contexts/LanguageContext"

export function DashboardStats() {
  const { theme } = useTheme()
  const { t, language } = useLanguage()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  // Sample data for the chart
  const chartData = [
    { name: language === "en" ? "Jan" : "Jan", users: 400 },
    { name: language === "en" ? "Feb" : "Fév", users: 600 },
    { name: language === "en" ? "Mar" : "Mar", users: 550 },
    { name: language === "en" ? "Apr" : "Avr", users: 800 },
    { name: language === "en" ? "May" : "Mai", users: 750 },
    { name: language === "en" ? "Jun" : "Jun", users: 1000 },
  ]

  const stats = [
    {
      title: t("dashboard.totalUsers"),
      value: "1,248",
      icon: Users,
      color: "from-dark-forest to-deep-forest",
      darkColor: "dark:from-forest-green dark:to-dark-forest",
    },
    {
      title: t("dashboard.newUsers"),
      value: "32",
      change: "+14%",
      trend: "up",
      icon: UserPlus,
      color: "from-deep-forest to-forest-green",
      darkColor: "dark:from-sage-green dark:to-deep-forest",
    },
    {
      title: t("dashboard.activeUsers"),
      value: "854",
      change: "+7.4%",
      trend: "up",
      icon: UserCheck,
      color: "from-forest-green to-sage-green",
      darkColor: "dark:from-sage dark:to-forest-green",
    },
    {
      title: t("dashboard.inactiveUsers"),
      value: "394",
      change: "-2.5%",
      trend: "down",
      icon: UserX,
      color: "from-sage-green to-sage",
      darkColor: "dark:from-sage dark:to-sage-green",
    },
  ]

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1, duration: 0.3 }}
          >
            <Card className="relative overflow-hidden transition-all duration-200 hover:shadow-lg dark:hover:shadow-2xl dark:hover:shadow-primary/10">
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} ${stat.darkColor} opacity-10`} />
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                  <stat.icon className="h-4 w-4 opacity-70" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold mb-1">{stat.value}</div>
                {stat.change && (
                  <div className="flex items-center text-xs">
                    {stat.trend === "up" ? (
                      <TrendingUp className="h-3 w-3 text-brick mr-1" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-burgundy mr-1" />
                    )}
                    <span className={stat.trend === "up" ? "text-brick" : "text-burgundy"}>
                      {stat.change} {t("dashboard.sinceLastMonth")}
                    </span>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <Card className="p-6">
        <CardHeader>
          <CardTitle>{t("dashboard.userEvolution")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <XAxis dataKey="name" stroke={theme === "dark" ? "#A3B18A" : "#344E41"} />
                <YAxis stroke={theme === "dark" ? "#A3B18A" : "#344E41"} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === "dark" ? "#3A5A40" : "#DAD7CD",
                    border: "none",
                    borderRadius: "8px",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke={theme === "dark" ? "#588157" : "#344E41"}
                  strokeWidth={2}
                  dot={{ fill: theme === "dark" ? "#588157" : "#344E41" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

