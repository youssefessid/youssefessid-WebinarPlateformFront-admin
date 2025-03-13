"use client"

import React from "react"
import { createContext, useContext, useState } from "react"
import { cn } from "@/lib/utils"

const SidebarContext = createContext({
  collapsed: false,
  setCollapsed: (collapsed: boolean) => {},
})

interface SidebarProviderProps {
  children: React.ReactNode
}

export const SidebarProvider = ({ children }: SidebarProviderProps) => {
  const [collapsed, setCollapsed] = useState(false)

  return <SidebarContext.Provider value={{ collapsed, setCollapsed }}>{children}</SidebarContext.Provider>
}

export const useSidebarContext = () => useContext(SidebarContext)

export const Sidebar = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  const { collapsed } = useSidebarContext()

  return (
    <aside
      className={cn(
        "flex flex-col border-r bg-secondary text-secondary-foreground w-64 shrink-0 transition-all duration-300",
        collapsed ? "w-16" : "w-64",
        className,
      )}
      {...props}
    >
      {children}
    </aside>
  )
}

export const SidebarHeader = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex items-center justify-between py-3 px-4 shrink-0", className)} {...props}>
    {children}
  </div>
)

export const SidebarContent = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex-1 py-4 px-3 overflow-y-auto", className)} {...props}>
    {children}
  </div>
)

export const SidebarFooter = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("py-3 px-4 mt-auto border-t", className)} {...props}>
    {children}
  </div>
)

export const SidebarMenu = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <ul className={cn("space-y-1", className)} {...props}>
    {children}
  </ul>
)

export const SidebarMenuItem = ({ className, children, ...props }: React.HTMLAttributes<HTMLLIElement>) => (
  <li className={cn("", className)} {...props}>
    {children}
  </li>
)

export const SidebarMenuButton = React.forwardRef<HTMLAnchorElement, React.AnchorHTMLAttributes<HTMLAnchorElement>>(
  ({ className, children, ...props }, ref) => (
    <a ref={ref} className={cn("block py-2 px-4 rounded-md", className)} {...props}>
      {children}
    </a>
  ),
)
SidebarMenuButton.displayName = "SidebarMenuButton"

export const SidebarMenuTrigger = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("py-2 px-4", className)} {...props}>
    {children}
  </div>
)

export const SidebarInset = ({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) => {
  const { collapsed } = useSidebarContext()

  return (
    <div className={cn("transition-all duration-300", collapsed ? "ml-16" : "ml-64", className)} {...props}>
      {children}
    </div>
  )
}

