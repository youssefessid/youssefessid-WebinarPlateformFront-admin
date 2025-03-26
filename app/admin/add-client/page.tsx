"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { useEnterpriseStore } from "@/store/enterpriseStore"
import { useClientStore } from "@/store/clientStore"
import { useLanguage } from "@/contexts/LanguageContext"
import { AuthCheck } from "@/components/auth/guards/auth-check"
import { toast } from "sonner"
import { PhoneNumberInput } from "@/components/ui/phone-input"
import { Info, UserPlus, CheckCircle2, Eye, EyeOff, ArrowLeft, ArrowRight, Shield, Lock } from "lucide-react"
import { SuccessPopup } from "@/components/ui/success-popup"
import { Stepper } from "@/components/ui/navigation/stepper"
import { Progress } from "@/components/ui/progress"
import { AnimatedFormStep } from "@/components/ui/forms/form-step"

// Create a function to get the phone validation schema based on isPhoneValid and language
const getPhoneSchema = (isPhoneValid: boolean, language: string) => {
  return z
    .string()
    .min(8, { message: "Phone number must be at least 8 characters" })
    .refine(() => isPhoneValid, {
      message:
        language === "en"
          ? "Phone number is not valid for the selected country"
          : "Le numéro de téléphone n'est pas valide pour le pays sélectionné",
    })
}

// Step 1: Personal information schema - base version without phone validation
const createPersonalInfoSchema = (isPhoneValid: boolean, language: string) =>
  z.object({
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
    phone: getPhoneSchema(isPhoneValid, language),
    jobTitle: z
      .string()
      .min(2, { message: "Job title must be at least 2 characters" })
      .max(100, { message: "Job title must be less than 100 characters" }),
    enterpriseId: z.string().min(1, { message: "Enterprise is required" }),
    role: z.enum(["administrator", "webinar_organizer", "speaker", "moderator"], {
      required_error: "Role is required",
    }),
  })

// Step 2: Password schema with strong password validation
const passwordSchema = z
  .object({
    password: z
      .string()
      .min(8, { message: "Password must be at least 8 characters" })
      .regex(/[A-Z]/, { message: "Password must contain at least one uppercase letter" })
      .regex(/[a-z]/, { message: "Password must contain at least one lowercase letter" })
      .regex(/[0-9]/, { message: "Password must contain at least one number" })
      .regex(/[^A-Za-z0-9]/, { message: "Password must contain at least one special character" }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

// Create the combined schema function
const createFormSchema = (isPhoneValid: boolean, language: string) => {
  return z.object({
    ...createPersonalInfoSchema(isPhoneValid, language).shape,
    ...passwordSchema.shape,
  })
}

type FormValues = z.infer<ReturnType<typeof createFormSchema>>

export default function AddClientPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const enterpriseIdParam = searchParams.get("enterpriseId")
  const { enterprises } = useEnterpriseStore()
  const { addClient, clients } = useClientStore()
  const { t, language } = useLanguage()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [selectedCountry, setSelectedCountry] = useState<string>("FR")
  const [showSuccessPopup, setShowSuccessPopup] = useState(false)
  const [newClientData, setNewClientData] = useState<any>(null)
  const [isPhoneValid, setIsPhoneValid] = useState<boolean>(true)
  const [currentStep, setCurrentStep] = useState(1)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwordStrength, setPasswordStrength] = useState(0)

  // Create form with the appropriate schema based on current step
  const form = useForm<FormValues>({
    resolver: zodResolver(
      currentStep === 1 ? createPersonalInfoSchema(isPhoneValid, language) : createFormSchema(isPhoneValid, language),
    ),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      jobTitle: "",
      enterpriseId: enterpriseIdParam || "",
      role: "webinar_organizer",
      password: "",
      confirmPassword: "",
    },
    mode: "onChange", // Enable real-time validation
  })

  // Update the resolver when isPhoneValid or language changes
  useEffect(() => {
    form.clearErrors("phone")
    form.trigger("phone")
  }, [isPhoneValid, language, form])

  // Set enterprise ID from URL parameter if available
  useEffect(() => {
    if (enterpriseIdParam) {
      form.setValue("enterpriseId", enterpriseIdParam)
    }
  }, [enterpriseIdParam, form])

  // Calculate password strength
  useEffect(() => {
    const password = form.watch("password")
    if (!password) {
      setPasswordStrength(0)
      return
    }

    let strength = 0
    // Length check
    if (password.length >= 8) strength += 20
    // Uppercase check
    if (/[A-Z]/.test(password)) strength += 20
    // Lowercase check
    if (/[a-z]/.test(password)) strength += 20
    // Number check
    if (/[0-9]/.test(password)) strength += 20
    // Special character check
    if (/[^A-Za-z0-9]/.test(password)) strength += 20

    setPasswordStrength(strength)
  }, [form.watch("password")])

  // Handle country change from phone input
  const handleCountryChange = (country: string) => {
    setSelectedCountry(country)
  }

  // Add a handler for phone validation changes
  const handlePhoneValidationChange = (isValid: boolean) => {
    setIsPhoneValid(isValid)
  }

  // Handle next step
  const handleNextStep = async () => {
    const isValid = await form.trigger(["firstName", "lastName", "email", "phone", "jobTitle", "enterpriseId", "role"])

    if (isValid && isPhoneValid) {
      // Check if email already exists
      const emailExists = clients.some((client) => client.email.toLowerCase() === form.getValues("email").toLowerCase())

      if (emailExists) {
        form.setError("email", {
          message: language === "en" ? "Email already in use" : "Cet email est déjà utilisé",
        })
        return
      }

      setCurrentStep(2)
    }
  }

  // Handle previous step
  const handlePreviousStep = () => {
    setCurrentStep(1)
  }

  const onSubmit = async (data: FormValues) => {
    setIsSubmitting(true)
    try {
      // Add the client with password
      const newClient = addClient({
        ...data,
        // In a real app, you would hash the password before storing it
        // This is just for demo purposes
      })

      // Show a success popup
      toast.success(
        <div className="flex flex-col gap-2">
          <p className="font-bold text-lg">{language === "en" ? "Member Client Added!" : "Membre Client Ajouté !"}</p>
          <p>
            {language === "en"
              ? `${data.firstName} ${data.lastName} has been added successfully to ${getEnterpriseName(data.enterpriseId)}.`
              : `${data.firstName} ${data.lastName} a été ajouté avec succès à ${getEnterpriseName(data.enterpriseId)}.`}
          </p>
        </div>,
        {
          duration: 5000,
          className: "bg-green-50 border-l-4 border-green-500 dark:bg-green-900/20",
          position: "top-center",
          icon: <CheckCircle2 className="h-6 w-6 text-green-500" />,
        },
      )

      setNewClientData({
        firstName: data.firstName,
        lastName: data.lastName,
        enterpriseName: getEnterpriseName(data.enterpriseId),
      })
      setShowSuccessPopup(true)
    } catch (error) {
      toast.error(language === "en" ? "Error adding member client" : "Erreur lors de l'ajout du membre client")
    } finally {
      setIsSubmitting(false)
    }
  }

  // Get enterprise name for display
  const getEnterpriseName = (id: string) => {
    const enterprise = enterprises.find((e) => e.id === id)
    return enterprise ? enterprise.name : ""
  }

  // Get color for password strength indicator
  const getPasswordStrengthColor = () => {
    if (passwordStrength < 40) return "bg-red-500"
    if (passwordStrength < 80) return "bg-yellow-500"
    return "bg-green-500"
  }

  // Get text for password strength
  const getPasswordStrengthText = () => {
    if (passwordStrength < 40) return language === "en" ? "Weak" : "Faible"
    if (passwordStrength < 80) return language === "en" ? "Medium" : "Moyen"
    return language === "en" ? "Strong" : "Fort"
  }

  return (
    <main className="container mx-auto py-10 px-4 md:px-6">
      <AuthCheck />
      <h1 className="text-3xl font-bold text-center mb-8 text-primary">
        {language === "en" ? "Add New Member Client" : "Ajouter un Nouveau Membre Client"}
      </h1>

      <Card className="max-w-4xl mx-auto shadow-lg border-primary/20">
        <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
          <CardTitle className="text-xl font-semibold flex items-center">
            <UserPlus className="h-5 w-5 mr-2" />
            {language === "en" ? "Member Client Information" : "Informations du Membre Client"}
          </CardTitle>
          <CardDescription className="text-secondary-foreground/80">
            {enterpriseIdParam ? (
              <>
                {language === "en"
                  ? `Adding member client for enterprise: ${getEnterpriseName(enterpriseIdParam)}`
                  : `Ajout d'un membre client pour l'entreprise: ${getEnterpriseName(enterpriseIdParam)}`}
              </>
            ) : (
              <>
                {language === "en"
                  ? "Fill in all required information to create a new member client"
                  : "Remplissez toutes les informations requises pour créer un nouveau membre client"}
              </>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-6">
          {/* Stepper */}
          <Stepper
            steps={[
              language === "en" ? "Personal Information" : "Informations Personnelles",
              language === "en" ? "Security" : "Sécurité",
            ]}
            currentStep={currentStep}
            className="mb-8"
          />

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Step 1: Personal Information */}
              <AnimatedFormStep title="" isActive={currentStep === 1} direction="horizontal">
                <div className="bg-muted/30 p-4 rounded-md mb-4">
                  <div className="flex items-start gap-2">
                    <Info className="h-5 w-5 text-primary mt-0.5" />
                    <p className="text-sm">
                      {language === "en"
                        ? "All fields marked with * are required. Make sure to select the appropriate role for this client."
                        : "Tous les champs marqués d'un * sont obligatoires. Assurez-vous de sélectionner le rôle approprié pour ce client."}
                    </p>
                  </div>
                </div>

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
                        <FormLabel className="text-base font-medium">
                          {language === "en" ? "Email" : "Email"} *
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
                        {!isPhoneValid && (
                          <p className="text-sm text-red-500">
                            {language === "en"
                              ? "Phone number is not valid for the selected country"
                              : "Le numéro de téléphone n'est pas valide pour le pays sélectionné"}
                          </p>
                        )}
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
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          disabled={!!enterpriseIdParam}
                        >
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
                      <FormDescription>
                        {language === "en"
                          ? "Select the appropriate role for this client"
                          : "Sélectionnez le rôle approprié pour ce client"}
                      </FormDescription>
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
                    onClick={() => router.push("/admin")}
                    className="border-primary/50 hover:bg-primary/10"
                  >
                    {language === "en" ? "Cancel" : "Annuler"}
                  </Button>
                  <Button
                    type="button"
                    onClick={handleNextStep}
                    className="bg-primary hover:bg-primary/90 flex items-center gap-2"
                  >
                    {language === "en" ? "Next" : "Suivant"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </AnimatedFormStep>

              {/* Step 2: Password */}
              <AnimatedFormStep title="" isActive={currentStep === 2} direction="horizontal">
                <div className="bg-muted/30 p-4 rounded-md mb-6">
                  <div className="flex items-start gap-2">
                    <Shield className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <p className="text-sm font-medium mb-1">
                        {language === "en" ? "Create a strong password" : "Créez un mot de passe fort"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {language === "en"
                          ? "Your password must include at least 8 characters, one uppercase letter, one lowercase letter, one number, and one special character."
                          : "Votre mot de passe doit contenir au moins 8 caractères, une lettre majuscule, une lettre minuscule, un chiffre et un caractère spécial."}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <FormField
                    control={form.control}
                    name="password"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-medium">
                          {language === "en" ? "Password" : "Mot de passe"} *
                        </FormLabel>
                        <div className="relative">
                          <FormControl>
                            <Input
                              type={showPassword ? "text" : "password"}
                              {...field}
                              placeholder={language === "en" ? "Enter password" : "Entrez le mot de passe"}
                              className="focus-visible:ring-primary pr-10"
                            />
                          </FormControl>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowPassword(!showPassword)}
                          >
                            {showPassword ? (
                              <EyeOff className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <Eye className="h-4 w-4 text-muted-foreground" />
                            )}
                          </Button>
                        </div>
                        <FormMessage />

                        {/* Password strength indicator */}
                        {field.value && (
                          <div className="mt-2 space-y-1">
                            <div className="flex justify-between items-center text-xs mb-1">
                              <span>{language === "en" ? "Password strength:" : "Force du mot de passe:"}</span>
                              <span
                                className={`font-medium ${
                                  passwordStrength < 40
                                    ? "text-red-500"
                                    : passwordStrength < 80
                                      ? "text-yellow-500"
                                      : "text-green-500"
                                }`}
                              >
                                {getPasswordStrengthText()}
                              </span>
                            </div>
                            <Progress
                              value={passwordStrength}
                              className="h-1"
                              indicatorClassName={getPasswordStrengthColor()}
                            />

                            {/* Password requirements checklist */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 mt-3">
                              <div className="flex items-center gap-1 text-xs">
                                <div
                                  className={`w-3 h-3 rounded-full ${
                                    field.value.length >= 8 ? "bg-green-500" : "bg-muted"
                                  }`}
                                ></div>
                                <span className="text-muted-foreground">
                                  {language === "en" ? "At least 8 characters" : "Au moins 8 caractères"}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-xs">
                                <div
                                  className={`w-3 h-3 rounded-full ${
                                    /[A-Z]/.test(field.value) ? "bg-green-500" : "bg-muted"
                                  }`}
                                ></div>
                                <span className="text-muted-foreground">
                                  {language === "en" ? "One uppercase letter" : "Une lettre majuscule"}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-xs">
                                <div
                                  className={`w-3 h-3 rounded-full ${
                                    /[a-z]/.test(field.value) ? "bg-green-500" : "bg-muted"
                                  }`}
                                ></div>
                                <span className="text-muted-foreground">
                                  {language === "en" ? "One lowercase letter" : "Une lettre minuscule"}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-xs">
                                <div
                                  className={`w-3 h-3 rounded-full ${
                                    /[0-9]/.test(field.value) ? "bg-green-500" : "bg-muted"
                                  }`}
                                ></div>
                                <span className="text-muted-foreground">
                                  {language === "en" ? "One number" : "Un chiffre"}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 text-xs">
                                <div
                                  className={`w-3 h-3 rounded-full ${
                                    /[^A-Za-z0-9]/.test(field.value) ? "bg-green-500" : "bg-muted"
                                  }`}
                                ></div>
                                <span className="text-muted-foreground">
                                  {language === "en" ? "One special character" : "Un caractère spécial"}
                                </span>
                              </div>
                            </div>
                          </div>
                        )}
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="confirmPassword"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-base font-medium">
                          {language === "en" ? "Confirm Password" : "Confirmer le mot de passe"} *
                        </FormLabel>
                        <div className="relative">
                          <FormControl>
                            <Input
                              type={showConfirmPassword ? "text" : "password"}
                              {...field}
                              placeholder={language === "en" ? "Confirm your password" : "Confirmez votre mot de passe"}
                              className="focus-visible:ring-primary pr-10"
                            />
                          </FormControl>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          >
                            {showConfirmPassword ? (
                              <EyeOff className="h-4 w-4 text-muted-foreground" />
                            ) : (
                              <Eye className="h-4 w-4 text-muted-foreground" />
                            )}
                          </Button>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-between space-x-2 mt-6 pt-4 border-t">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePreviousStep}
                    className="border-primary/50 hover:bg-primary/10 flex items-center gap-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    {language === "en" ? "Previous" : "Précédent"}
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="bg-primary hover:bg-primary/90 flex items-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <span className="animate-spin mr-1">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                          </svg>
                        </span>
                        {language === "en" ? "Adding..." : "Ajout en cours..."}
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4" />
                        {language === "en" ? "Create Account" : "Créer le Compte"}
                      </>
                    )}
                  </Button>
                </div>
              </AnimatedFormStep>
            </form>
          </Form>
        </CardContent>
      </Card>
      {newClientData && (
        <SuccessPopup
          open={showSuccessPopup}
          onOpenChange={setShowSuccessPopup}
          title={language === "en" ? "Member Client Added Successfully!" : "Membre Client Ajouté avec Succès !"}
          message={
            language === "en"
              ? `${newClientData.firstName} ${newClientData.lastName} has been added to ${newClientData.enterpriseName}.`
              : `${newClientData.firstName} ${newClientData.lastName} a été ajouté à ${newClientData.enterpriseName}.`
          }
          redirectUrl="/admin"
          redirectLabel={language === "en" ? "Go to Admin Dashboard" : "Aller au Tableau de Bord Admin"}
        />
      )}
    </main>
  )
}

