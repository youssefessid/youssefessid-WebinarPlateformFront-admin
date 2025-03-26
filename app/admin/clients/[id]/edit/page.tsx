"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useClientStore, type Client } from "@/store/clientStore"
import { useEnterpriseStore } from "@/store/enterpriseStore"
import { useLanguage } from "@/contexts/LanguageContext"
import { AuthCheck } from "@/components/auth/guards/auth-check"
import { toast } from "sonner"
import { PhoneNumberInput } from "@/components/ui/phone-input"
import { ArrowLeft, Save, Trash2 } from "lucide-react"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

// Validation schema
const formSchema = z.object({
  firstName: z
    .string()
    .min(2, { message: "First name must be at least 2 characters" })
    .max(50, { message: "First name must be less than 50 characters" }),
  lastName: z
    .string()
    .min(2, { message: "Last name must be at least 2 characters" })
    .max(50, { message: "Last name must be less than 50 characters" }),
  email: z
    .string()
    .email({ message: "Invalid email format" })
    .min(5, { message: "Email must be at least 5 characters" }),
  phone: z.string().min(8, { message: "Phone number must be at least 8 characters" }),
  jobTitle: z
    .string()
    .min(2, { message: "Job title must be at least 2 characters" })
    .max(100, { message: "Job title must be less than 100 characters" }),
  enterpriseId: z.string().min(1, { message: "Enterprise is required" }),
  role: z.enum(["administrator", "webinar_organizer", "speaker", "moderator"], {
    required_error: "Role is required",
  }),
})

type FormValues = z.infer<typeof formSchema>

export default function EditClientPage() {
  const params = useParams()
  const router = useRouter()
  const { t, language } = useLanguage()
  const { clients, updateClient, deleteClient } = useClientStore()
  const { enterprises } = useEnterpriseStore()
  const [client, setClient] = useState<Client | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedCountry, setSelectedCountry] = useState<string>("FR")
  const [isPhoneValid, setIsPhoneValid] = useState<boolean>(true)

  // Add a state for phone validation

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      jobTitle: "",
      enterpriseId: "",
      role: "webinar_organizer",
    },
    mode: "onChange",
  })

  useEffect(() => {
    formSchema.shape.phone = z
      .string()
      .min(8, { message: "Phone number must be at least 8 characters" })
      .refine((val) => isPhoneValid, {
        message:
          language === "en"
            ? "Phone number is not valid for the selected country"
            : "Le numéro de téléphone n'est pas valide pour le pays sélectionné",
      })
  }, [isPhoneValid, language])

  useEffect(() => {
    if (params.id) {
      const clientId = Array.isArray(params.id) ? params.id[0] : params.id
      const foundClient = clients.find((c) => c.id === clientId)

      if (foundClient) {
        setClient(foundClient)

        // Set form values
        form.reset({
          firstName: foundClient.firstName,
          lastName: foundClient.lastName,
          email: foundClient.email,
          phone: foundClient.phone,
          jobTitle: foundClient.jobTitle,
          enterpriseId: foundClient.enterpriseId,
          role: foundClient.role,
        })
      } else {
        toast.error(language === "en" ? "Client not found" : "Client non trouvé")
        router.push("/admin")
      }

      setIsLoading(false)
    }
  }, [params.id, clients, router, language, form])

  // Handle country change from phone input
  const handleCountryChange = (country: string) => {
    setSelectedCountry(country)
  }

  // Add a handler for phone validation changes
  const handlePhoneValidationChange = (isValid: boolean) => {
    setIsPhoneValid(isValid)
  }

  const onSubmit = async (data: FormValues) => {
    if (!client) return

    setIsSubmitting(true)
    try {
      // Check if email already exists (excluding current client)
      const emailExists = clients.some((c) => c.id !== client.id && c.email.toLowerCase() === data.email.toLowerCase())

      if (emailExists) {
        form.setError("email", {
          message: language === "en" ? "Email already in use" : "Cet email est déjà utilisé",
        })
        setIsSubmitting(false)
        return
      }

      // Update the client
      updateClient({
        ...client,
        ...data,
      })

      toast.success(language === "en" ? "Client updated successfully" : "Client mis à jour avec succès")

      // Redirect to client details
      router.push(`/admin/clients/${client.id}`)
    } catch (error) {
      toast.error(language === "en" ? "Error updating client" : "Erreur lors de la mise à jour du client")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = () => {
    if (!client) return

    deleteClient(client.id)
    toast.success(language === "en" ? "Client deleted successfully" : "Client supprimé avec succès")
    router.push("/admin")
  }

  if (isLoading) {
    return (
      <div className="container mx-auto py-10 px-4 md:px-6 flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">
            {language === "en" ? "Loading client data..." : "Chargement des données du client..."}
          </p>
        </div>
      </div>
    )
  }

  if (!client) {
    return (
      <div className="container mx-auto py-10 px-4 md:px-6">
        <Card>
          <CardContent className="pt-6 text-center">
            <p>{language === "en" ? "Client not found" : "Client non trouvé"}</p>
            <Button onClick={() => router.push("/admin")} className="mt-4">
              {language === "en" ? "Back to Admin" : "Retour à l'administration"}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <AuthCheck />

      <div className="mb-6 flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => router.push(`/admin/clients/${client.id}`)}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          {language === "en" ? "Back to Client Details" : "Retour aux détails du client"}
        </Button>

        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" className="flex items-center gap-2">
              <Trash2 className="h-4 w-4" />
              {language === "en" ? "Delete Client" : "Supprimer le client"}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{language === "en" ? "Are you sure?" : "Êtes-vous sûr ?"}</AlertDialogTitle>
              <AlertDialogDescription>
                {language === "en"
                  ? "This action cannot be undone. This will permanently delete the client and remove their data from our servers."
                  : "Cette action ne peut pas être annulée. Cela supprimera définitivement le client et ses données de nos serveurs."}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{language === "en" ? "Cancel" : "Annuler"}</AlertDialogCancel>
              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
                {language === "en" ? "Delete" : "Supprimer"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <Card className="max-w-4xl mx-auto shadow-lg border-primary/20">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <CardTitle className="text-xl font-semibold">
            {language === "en" ? "Edit Client" : "Modifier le Client"}
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">
                        {language === "en" ? "First Name" : "Prénom"} *
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder={language === "en" ? "Enter first name" : "Entrez le prénom"}
                          className="focus-visible:ring-primary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">
                        {language === "en" ? "Last Name" : "Nom"} *
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder={language === "en" ? "Enter last name" : "Entrez le nom"}
                          className="focus-visible:ring-primary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">{language === "en" ? "Email" : "Email"} *</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          {...field}
                          placeholder="example@company.com"
                          className="focus-visible:ring-primary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">
                        {language === "en" ? "Phone" : "Téléphone"} *
                      </FormLabel>
                      <FormControl>
                        <PhoneNumberInput
                          value={field.value}
                          onChange={field.onChange}
                          onCountryChange={handleCountryChange}
                          defaultCountry={selectedCountry}
                          error={!!form.formState.errors.phone}
                          onValidationChange={handlePhoneValidationChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="jobTitle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">
                        {language === "en" ? "Job Title" : "Titre du Poste"} *
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder={language === "en" ? "Enter job title" : "Entrez le titre du poste"}
                          className="focus-visible:ring-primary"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="enterpriseId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-base font-medium">
                        {language === "en" ? "Enterprise" : "Entreprise"} *
                      </FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="focus-visible:ring-primary">
                            <SelectValue
                              placeholder={language === "en" ? "Select enterprise" : "Sélectionner une entreprise"}
                            />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {enterprises.map((enterprise) => (
                            <SelectItem key={enterprise.id} value={enterprise.id}>
                              {enterprise.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem className="space-y-3">
                    <FormLabel className="text-base font-medium">{language === "en" ? "Role" : "Rôle"} *</FormLabel>
                    <FormControl>
                      <RadioGroup
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                      >
                        <FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 shadow-sm">
                          <FormControl>
                            <RadioGroupItem value="administrator" className="text-primary" />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel className="text-base font-medium">
                              {language === "en" ? "Administrator" : "Administrateur"}
                            </FormLabel>
                            <p className="text-sm text-muted-foreground">
                              {language === "en"
                                ? "Full access to all features and settings"
                                : "Accès complet à toutes les fonctionnalités et paramètres"}
                            </p>
                          </div>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 shadow-sm">
                          <FormControl>
                            <RadioGroupItem value="webinar_organizer" className="text-primary" />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel className="text-base font-medium">
                              {language === "en" ? "Webinar Organizer" : "Organisateur de Webinaire"}
                            </FormLabel>
                            <p className="text-sm text-muted-foreground">
                              {language === "en"
                                ? "Can create and manage webinars"
                                : "Peut créer et gérer des webinaires"}
                            </p>
                          </div>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 shadow-sm">
                          <FormControl>
                            <RadioGroupItem value="speaker" className="text-primary" />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel className="text-base font-medium">
                              {language === "en" ? "Speaker" : "Intervenant"}
                            </FormLabel>
                            <p className="text-sm text-muted-foreground">
                              {language === "en" ? "Can present in webinars" : "Peut présenter lors des webinaires"}
                            </p>
                          </div>
                        </FormItem>
                        <FormItem className="flex items-center space-x-3 space-y-0 rounded-md border p-4 shadow-sm">
                          <FormControl>
                            <RadioGroupItem value="moderator" className="text-primary" />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel className="text-base font-medium">
                              {language === "en" ? "Moderator" : "Modérateur"}
                            </FormLabel>
                            <p className="text-sm text-muted-foreground">
                              {language === "en"
                                ? "Can moderate webinar discussions"
                                : "Peut modérer les discussions des webinaires"}
                            </p>
                          </div>
                        </FormItem>
                      </RadioGroup>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-2 mt-6 pt-4 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push(`/admin/clients/${client.id}`)}
                  className="border-primary/50 hover:bg-primary/10"
                >
                  {language === "en" ? "Cancel" : "Annuler"}
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-primary hover:bg-primary/90 flex items-center gap-2"
                >
                  <Save className="h-4 w-4" />
                  {isSubmitting
                    ? language === "en"
                      ? "Saving..."
                      : "Enregistrement..."
                    : language === "en"
                      ? "Save Changes"
                      : "Enregistrer les modifications"}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </main>
  )
}

