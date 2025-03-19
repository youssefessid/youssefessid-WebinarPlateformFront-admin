"use client"

import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Mail, Phone, Building } from "lucide-react"
import { useLanguage } from "@/contexts/LanguageContext"

interface UserCardProps {
  user: {
    firstName: string
    lastName: string
    email: string
    phone: string
    companyName: string
    jobTitle: string
    country?: string
    plans?: string[]
  }
  showPlans?: boolean
  className?: string
}

export function UserCard({ user, showPlans = false, className = "" }: UserCardProps) {
  const { language } = useLanguage()

  // Utility function to get initials
  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase()
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle>{language === "en" ? "User Profile" : "Profil Utilisateur"}</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col items-center space-y-4">
        <Avatar className="h-24 w-24">
          <AvatarFallback className="text-xl bg-primary text-primary-foreground">
            {getInitials(user.firstName, user.lastName)}
          </AvatarFallback>
        </Avatar>
        <div className="text-center">
          <h3 className="text-xl font-bold">
            {user.firstName} {user.lastName}
          </h3>
          <p className="text-muted-foreground">{user.jobTitle}</p>
        </div>
        <div className="w-full space-y-2">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{user.email}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{user.phone}</span>
          </div>
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">{user.companyName}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

