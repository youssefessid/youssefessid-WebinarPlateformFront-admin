"use client"

import { motion } from "framer-motion"
import { UserPlus, Settings, Mail } from "lucide-react"
import { useLanguage } from "@/contexts/LanguageContext"

export function RecentActivity() {
  const { t, language } = useLanguage()

  const activities = [
    {
      icon: UserPlus,
      color: "text-green-500",
      bgColor: "bg-green-500/20",
      content: language === "en" ? "New client added" : "Nouveau client ajouté",
      user: "Marie Dubois",
      time: language === "en" ? "2 hours ago" : "Il y a 2 heures",
    },
    {
      icon: Settings,
      color: "text-blue-500",
      bgColor: "bg-blue-500/20",
      content: language === "en" ? "Profile updated" : "Mise à jour du profil",
      user: "Thomas Martin",
      time: language === "en" ? "3 hours ago" : "Il y a 3 heures",
    },
    {
      icon: Mail,
      color: "text-purple-500",
      bgColor: "bg-purple-500/20",
      content: language === "en" ? "Welcome email sent" : "Email de bienvenue envoyé",
      user: "Sophie Bernard",
      time: language === "en" ? "5 hours ago" : "Il y a 5 heures",
    },
  ]

  return (
    <div className="space-y-8">
      <h3 className="text-lg font-semibold">{t("dashboard.recentActivity")}</h3>
      <div className="space-y-6">
        {activities.map((activity, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-start space-x-4"
          >
            <div className={`p-2 rounded-full ${activity.bgColor}`}>
              <activity.icon className={`h-5 w-5 ${activity.color}`} />
            </div>
            <div className="flex-1 space-y-1">
              <p className="text-sm font-medium">{activity.content}</p>
              <div className="flex items-center text-xs text-muted-foreground">
                <span>{activity.user}</span>
                <span className="mx-1">•</span>
                <span>{activity.time}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

