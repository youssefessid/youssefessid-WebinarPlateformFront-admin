"use client"

import type React from "react"
import { useEffect, useState } from "react"
import { useLanguage } from "@/components/language/language-provider"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

interface AdministratorDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  administrator: any
  onSave: (administrator: any) => void
  clients: { id: string; name: string }[]
  isClientAdmin?: boolean
}

export function AdministratorDialog({
  open,
  onOpenChange,
  administrator,
  onSave,
  clients,
  isClientAdmin = true,
}: AdministratorDialogProps) {
  const { t } = useLanguage()
  const { toast } = useToast()
  const [formData, setFormData] = useState({
    id: "",
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    role: isClientAdmin ? "Client" : "ADMIN", 
    clientId: "",
  })

  useEffect(() => {
    if (administrator) {
      setFormData({
        ...administrator,
        password: "", 
        role: administrator.role || (isClientAdmin ? "Client" : "ADMIN"),
      })
    } else {
      setFormData({
        id: "",
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        role: isClientAdmin ? "Client" : "ADMIN",
        clientId: isClientAdmin ? clients[0]?.id || "" : "",
      })
    }
  }, [administrator, clients, isClientAdmin])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleClientChange = (value: string) => {
    setFormData((prev) => ({ ...prev, clientId: value }))
  }

  const handleRoleChange = (value: string) => {
    setFormData((prev) => ({ ...prev, role: value }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (isClientAdmin && !formData.clientId) {
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("admins.clientRequired") || "Client is required",
      })
      return
    }
    if (!formData.email || !formData.firstName || !formData.lastName || (!formData.password && !administrator)) {
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("common.requiredFields") || "All required fields must be filled",
      })
      return
    }
    if (isClientAdmin && isNaN(Number(formData.clientId))) {
      toast({
        variant: "destructive",
        title: t("common.error"),
        description: t("admins.invalidClientId") || "Client ID must be a valid number",
      })
      return
    }
    onSave(formData)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {administrator
                ? isClientAdmin
                  ? t("admins.edit")
                  : t("platformAdmins.edit")
                : isClientAdmin
                  ? t("admins.add")
                  : t("platformAdmins.add")}
            </DialogTitle>
            
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="firstName">{t("admins.firstName")}</Label>
                <Input id="firstName" name="firstName" value={formData.firstName} onChange={handleChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="lastName">{t("admins.lastName")}</Label>
                <Input id="lastName" name="lastName" value={formData.lastName} onChange={handleChange} required />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email">{t("auth.email")}</Label>
              <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password">{t("auth.password")}</Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                required={!administrator}
                placeholder={administrator ? "••••••••" : ""}
              />
            </div>

            {isClientAdmin && (
              <div className="grid gap-2">
                <Label htmlFor="clientId">{t("admins.client")}</Label>
                <Select value={formData.clientId} onValueChange={handleClientChange}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("common.selectClient")} />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((client) => (
                      <SelectItem key={client.id} value={client.id}>
                        {client.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="role">{t("admins.role")}</Label>
              <Select value={formData.role} onValueChange={handleRoleChange}>
                <SelectTrigger>
                  <SelectValue placeholder={t("admins.selectRole")} />
                </SelectTrigger>
                <SelectContent>
                  {isClientAdmin ? (
                    <SelectItem value="Client">{t("admins.roleClient")}</SelectItem>
                  ) : (
                    <SelectItem value="ADMIN">{t("admins.roleAdmin")}</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {t("common.cancel")}
            </Button>
            <Button type="submit">{t("common.save")}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
