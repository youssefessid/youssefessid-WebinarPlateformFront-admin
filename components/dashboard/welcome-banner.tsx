"use client"

import { motion } from "framer-motion"
import { useTheme } from "next-themes"

export function WelcomeBanner() {
  const { theme } = useTheme()

  return (
    <div className="relative overflow-hidden bg-gradient-to-r from-primary via-secondary to-accent">
      <motion.div
        className="absolute inset-0 opacity-25"
        style={{
          backgroundImage: `radial-gradient(circle at 25px 25px, white 2%, transparent 0%), 
                           radial-gradient(circle at 75px 75px, white 2%, transparent 0%)`,
          backgroundSize: "100px 100px",
        }}
        animate={{
          backgroundPosition: ["0px 0px", "100px 100px"],
        }}
        transition={{
          duration: 20,
          repeat: Number.POSITIVE_INFINITY,
          ease: "linear",
        }}
      />

      <div className="container mx-auto px-4 md:px-6 py-12 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <h1 className="text-3xl font-bold text-white mb-4">Bienvenue sur votre Tableau de Bord Webinova</h1>
          <p className="text-primary-foreground/90 text-lg">
            Gérez vos utilisateurs et consultez les statistiques en temps réel. Toutes les informations dont vous avez
            besoin en un coup d'œil.
          </p>
        </motion.div>
      </div>
    </div>
  )
}

