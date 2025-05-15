"use client"

import { useLanguage } from "@/components/language/language-provider"
import { Card, CardContent } from "@/components/ui/card"
import { motion } from "framer-motion"

interface WelcomeBannerProps {
  className?: string
}

export function WelcomeBanner({ className }: WelcomeBannerProps) {
  const { t } = useLanguage()


  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  }


  const childVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      whileHover={{ scale: 1.02, transition: { duration: 0.2 } }}
    >
      <Card className={`${className} border-primary bg-gradient-to-r from-primary/20 to-transparent`}>
        <CardContent className="p-6">
          <motion.div
            className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            <div className="space-y-1">
              <motion.h2 className="text-2xl font-bold tracking-tight text-[#e6156e]" variants={childVariants}>
                {t("dashboard.welcomeToWebinova")}
              </motion.h2>
              <motion.p className="text-sm text-muted-foreground" variants={childVariants}>
                {t("dashboard.welcomeMessage")}
              </motion.p>
            </div>
          </motion.div>
        </CardContent>
      </Card>
    </motion.div>
  )
}
