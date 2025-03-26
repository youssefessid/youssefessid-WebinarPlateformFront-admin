"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useData } from "@/contexts/DataContext"
import { useEnterpriseStore } from "@/store/enterpriseStore"
import { useLanguage } from "@/contexts/LanguageContext"
import { AuthCheck } from "@/components/auth/guards/auth-check"
import { toast } from "sonner"
import { PhoneNumberInput } from "@/components/ui/phone-input"
import { Info, AlertCircle, ArrowLeft, ArrowRight } from "lucide-react"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { CheckCircle2 } from "lucide-react"
import { SuccessPopup } from "@/components/ui/success-popup"

// Enhanced validation schema
const formSchema = z.object({
  name: z
    .string()
    .min(2, { message: "Enterprise name must be at least 2 characters" })
    .max(100, { message: "Enterprise name must be less than 100 characters" }),
  industry: z.string().min(1, { message: "Please select an industry" }),
  size: z.string().min(1, { message: "Please select a company size" }),
  contactEmail: z.string().email({ message: "Invalid email format" }),
  contactPhone: z.string().min(8, { message: "Phone number must be at least 8 characters" }),
  country: z.string().min(1, { message: "Country is required" }),
  address: z
    .string()
    .min(5, { message: "Address must be at least 5 characters" })
    .max(200, { message: "Address must be less than 200 characters" }),
  plan: z.string().min(1, { message: "Please select a plan" }), // Changed from plans array to single plan
})

type FormValues = z.infer<typeof formSchema>

export default function AddEnterprisePage() {
  const router = useRouter()
  const { industries, companySizes, countries, isLoading } = useData()
  const { addEnterprise, enterprises } = useEnterpriseStore()
  const { t, language } = useLanguage()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedCountry, setSelectedCountry] = useState<string>("FR")
  const [step, setStep] = useState<"details" | "plan">("details")
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)
  const [newEnterpriseData, setNewEnterpriseData] = useState<any>(null)

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      industry: "",
      size: "",
      contactEmail: "",
      contactPhone: "",
      country: "FR",
      address: "",
      plan: "",
    },
    mode: "onChange",
  })

  const onSubmit = async (data: FormValues) => {
    // Si nous sommes à l'étape des détails, vérifier et passer à l'étape du plan
    if (step === "details") {
      // Explicitly validate only the fields in the details step
      const detailsFields = ["name", "contactEmail", "contactPhone", "address", "country", "industry", "size"]

      try {
        // Validate each field individually to ensure all validations run
        const validationResults = await Promise.all(detailsFields.map((field) => form.trigger(field as any)))

        // Check if all validations passed
        const isDetailsValid = validationResults.every((result) => result === true)

        if (isDetailsValid) {
          setStep("plan")
        } else {
          toast.error(
            language === "en"
              ? "Please fill in all required fields correctly"
              : "Veuillez remplir correctement tous les champs obligatoires",
          )
        }
      } catch (error) {
        console.error("Validation error:", error)
        toast.error(
          language === "en" ? "An error occurred during validation" : "Une erreur s'est produite lors de la validation",
        )
      }
      return
    }

    // Si nous sommes à l'étape du plan, soumettre le formulaire
    const isFormValid = await form.trigger()
    if (!isFormValid) {
      toast.error(language === "en" ? "Please select a plan" : "Veuillez sélectionner un plan")
      return
    }

    setIsSubmitting(true)
    try {
      // Check if enterprise with same name already exists
      const nameExists = enterprises.some((enterprise) => enterprise.name.toLowerCase() === data.name.toLowerCase())

      if (nameExists) {
        form.setError("name", {
          message:
            language === "en"
              ? "An enterprise with this name already exists"
              : "Une entreprise avec ce nom existe déjà",
        })
        setStep("details")
        setIsSubmitting(false)
        return
      }

      // Convert single plan to array for compatibility with existing code
      const enterpriseData = {
        ...data,
        plans: [data.plan], // Convert single plan to array
      }

      // Add the enterprise
      addEnterprise(enterpriseData)

      toast.success(
        <div className="flex flex-col gap-2">
          <p className="font-bold text-lg">{language === "en" ? "Enterprise Added!" : "Entreprise Ajoutée !"}</p>
          <p>
            {language === "en"
              ? `${data.name} has been added successfully with the ${data.plan === "basic" ? "Basic" : data.plan === "premium" ? "Premium" : "Enterprise"} plan.`
              : `${data.name} a été ajoutée avec succès avec le plan ${data.plan === "basic" ? "Basique" : data.plan === "premium" ? "Premium" : "Entreprise"}.`}
          </p>
        </div>,
        {
          duration: 5000,
          className: "bg-green-50 border-l-4 border-green-500 dark:bg-green-900/20",
          position: "top-center",
          icon: <CheckCircle2 className="h-6 w-6 text-green-500" />,
        },
      )

      setNewEnterpriseData({
        name: data.name,
        plan: data.plan,
      })
      setShowSuccessPopup(true)

      // router.push("/admin")
    } catch (error) {
      toast.error(language === "en" ? "Error adding enterprise" : "Erreur lors de l'ajout de l'entreprise")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Function to manually advance to the next step
  const goToNextStep = async () => {
    const detailsFields = ["name", "contactEmail", "contactPhone", "address", "country", "industry", "size"]

    // Validate all fields in the current step
    const isValid = await form.trigger(detailsFields)

    if (isValid) {
      setStep("plan")
    } else {
      toast.error(
        language === "en"
          ? "Please fill in all required fields correctly"
          : "Veuillez remplir correctement tous les champs obligatoires",
      )
    }
  }

  // Handle country change from phone input
  const handleCountryChange = (country: string) => {
    setSelectedCountry(country)
    form.setValue("country", country)
  }

  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <AuthCheck />
      <h1 className="text-3xl font-bold text-center mb-8 text-primary">
        {language === "en" ? "Add New Enterprise" : "Ajouter une Nouvelle Entreprise"}
      </h1>

      <Card className="max-w-4xl mx-auto shadow-lg border-primary/20">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <CardTitle className="text-xl font-semibold flex items-center">
            {step === "details"
              ? language === "en"
                ? "Step 1: Enterprise Details"
                : "Étape 1: Détails de l'Entreprise"
              : language === "en"
                ? "Step 2: Select Plan"
                : "Étape 2: Sélectionner un Plan"}
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Info className="h-4 w-4 ml-2 cursor-help text-muted-foreground" />
                </TooltipTrigger>
                <TooltipContent>
                  <p className="max-w-xs">
                    {language === "en"
                      ? "Fill in all required information to create a new enterprise"
                      : "Remplissez toutes les informations requises pour créer une nouvelle entreprise"}
                  </p>
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Step 1: Enterprise Details */}
              {step === "details" && (
                <div className="space-y-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-medium">
                          {language === "en" ? "Enterprise Name" : "Nom de l'Entreprise"} *
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder={language === "en" ? "Enter enterprise name" : "Entrez le nom de l'entreprise"}
                            className="focus-visible:ring-primary"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="contactEmail"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-medium">
                            {language === "en" ? "Contact Email" : "Email de Contact"} *
                          </FormLabel>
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
                      name="contactPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-medium">
                            {language === "en" ? "Contact Phone" : "Téléphone de Contact"} *
                          </FormLabel>
                          <FormControl>
                            <PhoneNumberInput
                              value={field.value}
                              onChange={field.onChange}
                              onCountryChange={handleCountryChange}
                              defaultCountry={selectedCountry}
                              error={!!form.formState.errors.contactPhone}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-medium">
                          {language === "en" ? "Address" : "Adresse"} *
                        </FormLabel>
                        <FormControl>
                          <Input
                            {...field}
                            placeholder={language === "en" ? "Enter full address" : "Entrez l'adresse complète"}
                            className="focus-visible:ring-primary"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-medium">
                            {language === "en" ? "Country" : "Pays"} *
                          </FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="focus-visible:ring-primary">
                                <SelectValue
                                  placeholder={language === "en" ? "Select country" : "Sélectionner un pays"}
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {countries.map((country) => (
                                <SelectItem key={country.code} value={country.code}>
                                  <span className="mr-2 text-lg">{country.flag}</span> {country.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="industry"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-medium">
                            {language === "en" ? "Industry" : "Secteur d'Activité"} *
                          </FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="focus-visible:ring-primary">
                                <SelectValue
                                  placeholder={language === "en" ? "Select industry" : "Sélectionner un secteur"}
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {industries.map((industry) => (
                                <SelectItem key={industry.value} value={industry.value}>
                                  {industry.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="size"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-base font-medium">
                            {language === "en" ? "Company Size" : "Taille de l'Entreprise"} *
                          </FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger className="focus-visible:ring-primary">
                                <SelectValue
                                  placeholder={language === "en" ? "Select size" : "Sélectionner une taille"}
                                />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {companySizes.map((size) => (
                                <SelectItem key={size.value} value={size.value}>
                                  {size.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="flex justify-between mt-6">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => router.push("/admin")}
                      className="border-primary/50 hover:bg-primary/10"
                    >
                      {language === "en" ? "Cancel" : "Annuler"}
                    </Button>

                    <Button
                      type="button"
                      onClick={goToNextStep}
                      className="bg-primary hover:bg-primary/90 flex items-center gap-2"
                    >
                      {language === "en" ? "Next: Select Plan" : "Suivant: Sélectionner un Plan"}
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}

              {/* Step 2: Plan Selection */}
              {step === "plan" && (
                <div className="space-y-4">
                  <div className="bg-muted/30 p-4 rounded-md mb-4">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-5 w-5 text-primary mt-0.5" />
                      <p className="text-sm">
                        {language === "en"
                          ? "Select a plan for this enterprise. The plan determines what features and services are available."
                          : "Sélectionnez un plan pour cette entreprise. Le plan détermine quelles fonctionnalités et services sont disponibles."}
                      </p>
                    </div>
                  </div>

                  <FormField
                    control={form.control}
                    name="plan"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel className="text-base font-medium">
                          {language === "en" ? "Select Plan" : "Sélectionner un Plan"} *
                        </FormLabel>
                        <FormControl>
                          <RadioGroup onValueChange={field.onChange} value={field.value} className="space-y-4">
                            {["basic", "premium", "enterprise"].map((plan) => (
                              <FormItem
                                key={plan}
                                className="flex items-start space-x-3 space-y-0 rounded-md border p-4 shadow-sm"
                              >
                                <FormControl>
                                  <RadioGroupItem value={plan} className="mt-1" />
                                </FormControl>
                                <div className="space-y-1 leading-none">
                                  <FormLabel className="text-base font-medium">
                                    {plan === "basic"
                                      ? language === "en"
                                        ? "Basic Plan"
                                        : "Plan Basique"
                                      : plan === "premium"
                                        ? language === "en"
                                          ? "Premium Plan"
                                          : "Plan Premium"
                                        : language === "en"
                                          ? "Enterprise Plan"
                                          : "Plan Entreprise"}
                                  </FormLabel>
                                  <p className="text-sm text-muted-foreground">
                                    {plan === "basic"
                                      ? language === "en"
                                        ? "Essential features for small teams"
                                        : "Fonctionnalités essentielles pour petites équipes"
                                      : plan === "premium"
                                        ? language === "en"
                                          ? "Advanced features for growing businesses"
                                          : "Fonctionnalités avancées pour entreprises en croissance"
                                        : language === "en"
                                          ? "Complete solution for large organizations"
                                          : "Solution complète pour grandes organisations"}
                                  </p>
                                  <p className="text-sm font-medium mt-2">
                                    {plan === "basic" ? "29€" : plan === "premium" ? "99€" : "299€"} /
                                    {language === "en" ? " month" : " mois"}
                                  </p>
                                </div>
                              </FormItem>
                            ))}
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-between mt-6">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setStep("details")}
                      className="border-primary/50 hover:bg-primary/10 flex items-center gap-2"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      {language === "en" ? "Back to Details" : "Retour aux Détails"}
                    </Button>

                    <Button
                      type="submit"
                      disabled={isSubmitting || !form.getValues("plan")}
                      className="bg-primary hover:bg-primary/90"
                    >
                      {isSubmitting
                        ? language === "en"
                          ? "Adding..."
                          : "Ajout en cours..."
                        : language === "en"
                          ? "Add Enterprise"
                          : "Ajouter l'Entreprise"}
                    </Button>
                  </div>
                </div>
              )}
            </form>
          </Form>
        </CardContent>
      </Card>
      {newEnterpriseData && (
        <SuccessPopup
          open={showSuccessPopup}
          onOpenChange={setShowSuccessPopup}
          title={language === "en" ? "Enterprise Added Successfully!" : "Entreprise Ajoutée avec Succès !"}
          message={
            language === "en"
              ? `${newEnterpriseData.name} has been added with the ${newEnterpriseData.plan === "basic" ? "Basic" : newEnterpriseData.plan === "premium" ? "Premium" : "Enterprise"} plan.`
              : `${newEnterpriseData.name} a été ajoutée avec le plan ${newEnterpriseData.plan === "basic" ? "Basique" : newEnterpriseData.plan === "premium" ? "Premium" : "Entreprise"}.`
          }
          redirectUrl="/admin"
          redirectLabel={language === "en" ? "Go to Admin Dashboard" : "Aller au Tableau de Bord Admin"}
        />
      )}
    </main>
  )
}

