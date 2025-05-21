"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useLanguage } from "@/components/language/language-provider"
import { BarChart3, Building, Calendar, FileText, FolderTree, LogOut, Tag, Users, Video } from "lucide-react"
import { cn } from "@/lib/utils"
import { useSidebar } from "@/components/sidebar-provider"
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"

const sidebarLinks = [
  {
    href: "/admin",
    icon: BarChart3,
    label: "nav.dashboard",
  },
  {
    href: "/admin/clients",
    icon: Building,
    label: "nav.clients",
  },
  {
    href: "/admin/administrators",
    icon: Users,
    label: "nav.clientAdministrators",
  },
  {
    href: "/admin/platform-administrators",
    icon: Users,
    label: "nav.platformAdministrators",
  },
  {
    href: "/admin/plans",
    icon: FileText,
    label: "nav.plans",
  },
  {
    href: "/admin/subscriptions",
    icon: Calendar,
    label: "nav.subscriptions",
  },
  {
    href: "/admin/categories",
    icon: FolderTree,
    label: "nav.categories",
  },
  {
    href: "/admin/subcategories",
    icon: FolderTree,
    label: "nav.subcategories",
  },
  {
    href: "/admin/tags",
    icon: Tag,
    label: "nav.tags",
  },
  {
    href: "/admin/webinars",
    icon: Video,
    label: "nav.webinars",
  },
]

export function DashboardSidebar() {
  const { t } = useLanguage()
  const pathname = usePathname()
  const router = useRouter()
  const { isOpen, closeSidebar } = useSidebar()

  const handleLogout = () => {
    router.push("/sign-in")
  }

  const SidebarContent = () => (
    <div className="flex h-full flex-col">
      <div className="flex flex-1 flex-col gap-2 p-4">
        {sidebarLinks.map((link) => (
          <Button
            key={link.href}
            variant={pathname === link.href ? "default" : "ghost"}
            className={cn(
              "justify-start transition-all duration-200",
              pathname === link.href
                ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
                : "hover:translate-x-1",
            )}
            asChild
            onClick={closeSidebar}
          >
            <Link href={link.href}>
              <link.icon className="mr-2 h-5 w-5" />
              {t(link.label)}
            </Link>
          </Button>
        ))}
      </div>
      <div className="border-t p-4">
        <Button
          variant="ghost"
          className="w-full justify-start text-destructive hover:bg-destructive/10 transition-all duration-200"
          onClick={handleLogout}
        >
          <LogOut className="mr-2 h-5 w-5" />
          {t("nav.logout")}
        </Button>
      </div>
    </div>
  )

  return (
    <Sheet open={isOpen} onOpenChange={closeSidebar}>
      <SheetContent side="left" className="w-64 p-0">
        <SheetHeader className="border-b p-4">
          <SheetTitle className="flex items-center gap-2">
            <Logo size={24} />
            <span>
              <span className="text-[#e6156e]">Webi</span>
              <span className="text-[#00d4b8]">nova</span>
            </span>
          </SheetTitle>
        </SheetHeader>
        <SidebarContent />
      </SheetContent>
    </Sheet>
  )
}
