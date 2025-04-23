"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Building, UserPlus, Menu, X, Package, Users, Plus, FolderTree, FolderOpen, Tag } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { WebinovaLogo } from "@/components/ui/webinova-logo"
import { useLanguage } from "@/contexts/LanguageContext"
import { LogoutButton } from "@/components/auth/logout-button"
import { useClientStore } from "@/store/clientStore"
import { useEnterpriseStore } from "@/store/enterpriseStore"

export function Sidebar() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const { t } = useLanguage()
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [showUsers, setShowUsers] = useState(false)

  // Récupérer les clients et les entreprises
  const { clients } = useClientStore()
  const { enterprises } = useEnterpriseStore()

  useEffect(() => {
    // Check if user is authenticated
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true"
    setIsAuthenticated(isLoggedIn)
  }, [])

  const links = [
    { href: "/dashboard", label: t("nav.home"), icon: Home },
    { href: "/admin", label: t("nav.enterprises"), icon: Building },
    { href: "/admin/add-enterprise", label: t("nav.addEnterprise"), icon: Plus },
    { href: "/admin/clients", label: t("nav.clients"), icon: Users },
    { href: "/admin/add-client", label: t("nav.addMemberClient"), icon: UserPlus },
    { href: "/plans", label: t("nav.plans"), icon: Package },
    { href: "/admin/categories", label: t("nav.categories"), icon: FolderTree },
    { href: "/admin/subcategories", label: t("nav.subcategories"), icon: FolderOpen },
    { href: "/admin/tags", label: t("nav.tags"), icon: Tag },
  ]

  const toggleSidebar = () => setIsOpen(!isOpen)

  // Fonction pour obtenir le nom de l'entreprise
  const getEnterpriseName = (enterpriseId) => {
    const enterprise = enterprises.find((e) => e.id === enterpriseId)
    return enterprise ? enterprise.name : "Unknown Enterprise"
  }

  // Obtenir les initiales pour l'avatar
  const getInitials = (firstName, lastName) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
  }

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        className="text-primary-foreground hover:bg-primary-foreground/10"
        onClick={toggleSidebar}
      >
        {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
      </Button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            className="fixed top-0 left-0 h-full w-64 bg-primary text-primary-foreground shadow-lg z-50 overflow-y-auto"
          >
            <div className="flex flex-col h-full">
              <div className="p-4">
                <Link href="/dashboard" className="flex items-center gap-2 text-lg font-semibold">
                  <WebinovaLogo width={120} height={35} brightMode={true} />
                </Link>
              </div>
              <nav className="flex-1 p-4">
                <ul className="space-y-2">
                  {links.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className={cn(
                          "flex items-center gap-2 p-2 rounded-lg transition-colors",
                          pathname === link.href
                            ? "bg-primary-foreground/10 text-primary-foreground"
                            : "hover:bg-primary-foreground/10",
                        )}
                        onClick={() => setIsOpen(false)}
                      >
                        <link.icon className="h-4 w-4" />
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="p-4 mt-auto border-t border-primary-foreground/10">
                <div className="flex items-center gap-2 p-2 rounded-lg hover:bg-primary-foreground/10 transition-colors">
                  <LogoutButton
                    variant="ghost"
                    className="w-full justify-start p-0 text-primary-foreground hover:bg-transparent"
                    onClick={() => setIsOpen(false)}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {isOpen && <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={() => setIsOpen(false)} />}
    </>
  )
}
