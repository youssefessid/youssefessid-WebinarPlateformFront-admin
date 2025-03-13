"use client"

import { useState, useMemo } from "react"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Edit, Trash2, Eye, Loader2, ArrowUpDown } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { UserDetailView } from "./user-view-detail"
import { useData } from "@/contexts/DataContext"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { useUserStore, type User } from "@/store/userStore"
import { useLanguage } from "@/contexts/LanguageContext"

const plans = [
  { id: "basic", label: "Plan Basique", color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300" },
  {
    id: "premium",
    label: "Plan Premium",
    color: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  },
  {
    id: "enterprise",
    label: "Plan Entreprise",
    color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  },
]

type SortCriterion = "name" | "email" | "company" | "plan"

export function UserManagement() {
  const { countries, industries, companySizes, isLoading, error, refreshData } = useData()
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

  // Translate plan labels based on current language
  const getLocalizedPlans = useMemo(() => {
    return plans.map((plan) => ({
      ...plan,
      label:
        language === "en"
          ? plan.id === "basic"
            ? "Basic Plan"
            : plan.id === "premium"
              ? "Premium Plan"
              : "Enterprise Plan"
          : plan.label,
    }))
  }, [language])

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

  const filteredUsers = sortedUsers.filter(
    (user) =>
      user.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.companyName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <Card className="w-full border-accent">
      <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
        <CardTitle className="text-2xl font-bold">{t("users.management")}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex justify-between items-center mb-4 mt-4">
          <div className="flex items-center space-x-4">
            <div className="relative w-64">
              <Input
                type="text"
                placeholder={t("users.search")}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            </div>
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
          <Button onClick={refreshData} variant="outline" size="sm" disabled={isLoading} className="mr-2">
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            {t("users.refreshData")}
          </Button>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Table>
          <TableHeader className="bg-accent/50">
            <TableRow>
              <TableHead>{t("users.name")}</TableHead>
              <TableHead>{t("users.email")}</TableHead>
              <TableHead>{t("users.company")}</TableHead>
              <TableHead>{t("users.plans")}</TableHead>
              <TableHead>{t("users.actions")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.length > 0 ? (
              filteredUsers.map((user) => (
                <TableRow key={user.id} className="hover:bg-accent/20">
                  <TableCell>{`${user.firstName} ${user.lastName}`}</TableCell>
                  <TableCell>{user.email}</TableCell>
                  <TableCell>{user.companyName}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {user.plans.map((plan) => {
                        const planObj = getLocalizedPlans.find((p) => p.id === plan)
                        return planObj ? (
                          <Badge key={plan} className={planObj.color}>
                            {planObj.label}
                          </Badge>
                        ) : (
                          <Badge key={plan}>{plan}</Badge>
                        )
                      })}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="outline"
                      size="icon"
                      className="mr-2 bg-accent text-accent-foreground"
                      onClick={() => handleViewDetails(user)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="mr-2 bg-secondary text-secondary-foreground"
                      onClick={() => handleEdit(user)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="destructive" size="icon" onClick={() => handleDelete(user.id)}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                  {t("users.noUsers")}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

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
                    {getLocalizedPlans.map((plan) => (
                      <div key={plan.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={plan.id}
                          checked={editingUser.plans.includes(plan.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              setEditingUser({ ...editingUser, plans: [...editingUser.plans, plan.id] })
                            } else {
                              setEditingUser({
                                ...editingUser,
                                plans: editingUser.plans.filter((p) => p !== plan.id),
                              })
                            }
                          }}
                        />
                        <Label htmlFor={plan.id}>{plan.label}</Label>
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

