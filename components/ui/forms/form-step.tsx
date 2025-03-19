"use client"

import { motion } from "framer-motion"
import type { ReactNode } from "react"

interface FormStepProps {
  title: string
  children: ReactNode
  className?: string
}

export function FormStep({ title, children, className = "" }: FormStepProps) {
  return (
    <div className={`space-y-4 ${className}`}>
      {title && <h2 className="text-xl font-semibold text-primary">{title}</h2>}
      {children}
    </div>
  )
}

interface AnimatedFormStepProps extends FormStepProps {
  isActive: boolean
  direction?: "horizontal" | "vertical"
}

export function AnimatedFormStep({
  title,
  children,
  isActive,
  direction = "horizontal",
  className = "",
}: AnimatedFormStepProps) {
  // Animation variants based on direction
  const variants =
    direction === "horizontal"
      ? {
          initial: { opacity: 0, x: 50 },
          animate: { opacity: 1, x: 0 },
          exit: { opacity: 0, x: -50 },
        }
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: -20 },
        }

  if (!isActive) return null

  return (
    <motion.div
      initial="initial"
      animate="animate"
      exit="exit"
      variants={variants}
      transition={{ duration: 0.3 }}
      className={className}
    >
      <FormStep title={title}>{children}</FormStep>
    </motion.div>
  )
}

