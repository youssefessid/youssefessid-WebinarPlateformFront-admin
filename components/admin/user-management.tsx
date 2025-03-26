"use client"

import { useState, useMemo, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { ArrowUpDown } from "lucide-react"
import { UserDetailView } from "./user-view-detail"
import { useData } from "@/contexts/DataContext"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useUserStore, type User } from "@/store/userStore"
import { useLanguage } from "@/contexts/LanguageContext"
import { useRouter } from "next/navigation"
import { SearchInput } from "@/components/ui/inputs/search-input"
import { DataTable } from "@/components/ui/data-display/data-table"
import { ActionButtons } from "@/components/ui/actions/action-buttons"
import { PlanBadge } from "@/components/ui/data-display/plan-badge"
import { LoadingSpinner } from "@/components/ui/loading-spinner"
import { Loader2 } from "lucide-react"

type SortCriterion = "name" | "email" | "company" | "plan"

export function UserManagement() {
  const router = useRouter()
  const { industries, companySizes, isLoading, error, refreshData } = useData()
  const { users, updateUser, deleteUser } = useUserStore()
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [activeTab, setActiveTab] = useState("overview")
  const [sortCriterion, setSortCriterion] = useState<SortCriterion>("name")
  const [sortDirection, setSortDirection] = useState<"ascending" | "descending">("ascending")
  const { t, language } = useLanguage()
  const [isClientLoaded, setIsClientLoaded] = useState(false)

  useEffect(() => {
    setIsClientLoaded(true)
  }, [])

  const handleEdit = (user: User) => {
    setEditingUser(user)
    setIsDialogOpen(true)
  }

  const handleDelete = (userId: string) => {
    deleteUser(userId)
  }

  const handleSave = (updatedUser: User) => {
    updateUser(updatedUser)
    setIsDialogOpen(false)
  }

  const handleViewDetails = (user: User) => {
    setSelectedUser(user)
    setIsDetailsDialogOpen(true)
    setActiveTab("overview")
  }

  const handleSort = (criterion: SortCriterion) => {
    if (criterion === sortCriterion) {
      setSortDirection(sortDirection === "ascending" ? "descending" : "ascending")
    } else {
      setSortCriterion(criterion)
      setSortDirection("ascending")
    }
  }

  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => {
      let compareA, compareB
      switch (sortCriterion) {
        case "name":
          compareA = `${a.firstName} ${a.lastName}`.toLowerCase()
          compareB = `${b.firstName} ${b.lastName}`.toLowerCase()
          break
        case "email":
          compareA = a.email.toLowerCase()
          compareB = b.email.toLowerCase()
          break
        case "company":
          compareA = a.companyName.toLowerCase()
          compareB = b.companyName.toLowerCase()
          break
        case "plan":
          compareA = a.plans[0] || ""
          compareB = b.plans[0] || ""
          break
        default:
          return 0
      }
      if (compareA < compareB) return sortDirection === "ascending" ? -1 : 1
      if (compareA > compareB) return sortDirection === "ascending" ? 1 : -1
      return 0
    })
  }, [users, sortCriterion, sortDirection])

  const filteredUsers = useMemo(() => {
    return sortedUsers.filter(
      (user) =>
        user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.companyName.toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [sortedUsers, searchTerm])

  // Get industry label
  const getIndustryLabel = (value: string) => {
    const industry = industries.find((i) => i.value === value)
    return industry ? industry.label : value
  }

  // Get company size label
  const getCompanySizeLabel = (value: string) => {
    const size = companySizes.find((s) => s.value === value)
    return size ? size.label : value
  }

  // Define table columns
  const columns = [
    {
      key: "name",
      header: t("users.name"),
      cell: (user: User) => `${user.firstName} ${user.lastName}`,
    },
    {
      key: "email",
      header: t("users.email"),
      cell: (user: User) => user.email,
    },
    {
      key: "company",
      header: t("users.company"),
      cell: (user: User) => user.companyName,
    },
    {
      key: "plans",
      header: t("users.plans"),
      cell: (user: User) => (
        <div className="flex flex-wrap gap-1">
          {user.plans.map((plan) => (
            <PlanBadge key={plan} planId={plan} size="sm" />
          ))}
        </div>
      ),
    },
    {
      key: "actions",
      header: t("users.actions"),
      cell: (user: User) => (
        <ActionButtons
          onView={() => handleViewDetails(user)}
          onEdit={() => handleEdit(user)}
          onDelete={() => handleDelete(user.id)}
        />
      ),
    },
  ]

  if (!isClientLoaded || isLoading) {
    return (
      <Card className="w-full border-accent">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <div className="flex justify-between items-center">
            <CardTitle className="text-2xl font-bold">{t("users.management")}</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="flex justify-center items-center py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-4" />
            <p className="text-muted-foreground">{t("users.loading") || "Loading users..."}</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full border-accent">
      <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
        <div className="flex justify-between items-center">
          <CardTitle className="text-2xl font-bold">{t("users.management")}</CardTitle>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center mb-4 mt-4">
          <div className="flex items-center space-x-4">
            <SearchInput value={searchTerm} onChange={setSearchTerm} placeholder={t("users.search")} className="w-64" />
            <Select value={sortCriterion} onValueChange={(value) => handleSort(value as SortCriterion)}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder={t("users.sortBy")} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">{t("users.name")}</SelectItem>
                <SelectItem value="email">{t("users.email")}</SelectItem>
                <SelectItem value="company">{t("users.company")}</SelectItem>
                <SelectItem value="plan">{t("users.plans")}</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setSortDirection(sortDirection === "ascending" ? "descending" : "ascending")}
            >
              <ArrowUpDown className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <LoadingSpinner text={t("users.loading") || "Loading users..."} />
          </div>
        ) : (
          <DataTable
            data={filteredUsers}
            columns={columns}
            keyExtractor={(user) => user.id}
            emptyMessage={t("users.noUsers")}
          />
        )}

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>{t("users.editUser")}</DialogTitle>
            </DialogHeader>
            {editingUser && (
              <Tabs defaultValue="personal" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="personal">{t("tabs.personal")}</TabsTrigger>
                  <TabsTrigger value="professional">{t("tabs.professional")}</TabsTrigger>
                  <TabsTrigger value="plans">{t("users.plans")}</TabsTrigger>
                </TabsList>
                <TabsContent value="personal">
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="firstName">{t("register.firstName")}</Label>
                        <Input
                          id="firstName"
                          value={editingUser.firstName}
                          onChange={(e) => setEditingUser({ ...editingUser, firstName: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName">{t("register.lastName")}</Label>
                        <Input
                          id="lastName"
                          value={editingUser.lastName}
                          onChange={(e) => setEditingUser({ ...editingUser, lastName: e.target.value })}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="email">{t("auth.email")}</Label>
                      <Input
                        id="email"
                        type="email"
                        value={editingUser.email}
                        onChange={(e) => setEditingUser({ ...editingUser, email: e.target.value })}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="phone">{t("register.phone")}</Label>
                        <Input
                          id="phone"
                          value={editingUser.phone}
                          onChange={(e) => setEditingUser({ ...editingUser, phone: e.target.value })}
                        />
                      </div>
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="professional">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="companyName">{t("register.companyName")}</Label>
                      <Input
                        id="companyName"
                        value={editingUser.companyName}
                        onChange={(e) => setEditingUser({ ...editingUser, companyName: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label htmlFor="industry">{t("register.industry")}</Label>
                      {isLoading ? (
                        <div className="h-10 w-full bg-muted animate-pulse rounded-md"></div>
                      ) : (
                        <Select
                          value={editingUser.industry}
                          onValueChange={(value) => setEditingUser({ ...editingUser, industry: value })}
                        >
                          <SelectTrigger>
                            <SelectValue
                              placeholder={
                                language === "en" ? "Select an industry" : "Sélectionnez un secteur d'activité"
                              }
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {industries.map((industry) => (
                              <SelectItem key={industry.value} value={industry.value}>
                                {industry.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="companySize">{t("register.companySize")}</Label>
                      {isLoading ? (
                        <div className="h-10 w-full bg-muted animate-pulse rounded-md"></div>
                      ) : (
                        <Select
                          value={editingUser.companySize}
                          onValueChange={(value) => setEditingUser({ ...editingUser, companySize: value })}
                        >
                          <SelectTrigger>
                            <SelectValue
                              placeholder={
                                language === "en" ? "Select company size" : "Sélectionnez la taille de l'entreprise"
                              }
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {companySizes.map((size) => (
                              <SelectItem key={size.value} value={size.value}>
                                {size.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="jobTitle">{t("register.jobTitle")}</Label>
                      <Input
                        id="jobTitle"
                        value={editingUser.jobTitle}
                        onChange={(e) => setEditingUser({ ...editingUser, jobTitle: e.target.value })}
                      />
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="plans">
                  <div className="space-y-4">
                    {["basic", "premium", "enterprise"].map((planId) => (
                      <div key={planId} className="flex items-center space-x-2">
                        <Checkbox
                          id={planId}
                          checked={editingUser.plans.includes(planId)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setEditingUser({ ...editingUser, plans: [...editingUser.plans, planId] })
                            } else {
                              setEditingUser({
                                ...editingUser,
                                plans: editingUser.plans.filter((p) => p !== planId),
                              })
                            }
                          }}
                        />
                        <Label htmlFor={planId}>
                          <PlanBadge planId={planId} />
                        </Label>
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            )}
            <div className="flex justify-end space-x-2 mt-4">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                {t("users.cancel")}
              </Button>
              <Button onClick={() => handleSave(editingUser!)}>{t("users.save")}</Button>
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
          <DialogContent className="max-w-4xl">
            <DialogHeader>
              <DialogTitle>{t("users.userDetails")}</DialogTitle>
            </DialogHeader>
            {selectedUser && <UserDetailView user={selectedUser} activeTab={activeTab} setActiveTab={setActiveTab} />}
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                {t("users.close")}
              </Button>
              <Button
                onClick={() => {
                  setIsDetailsDialogOpen(false)
                  handleEdit(selectedUser!)
                }}
              >
                {t("users.edit")}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}

