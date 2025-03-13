"use client"

import { useState, useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Form } from "@/components/ui/form"
import { PersonalInfoStep } from "@/components/steps/personal-info-step"
import { SecurityStep } from "@/components/steps/security-step"
import { CompanyInfoStep } from "@/components/steps/company-info-step"
import { CheckCircle2, ArrowLeft, ArrowRight } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { useUserStore } from "@/store/userStore"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { useLanguage } from "@/contexts/LanguageContext"

const formSchema = z
  .object({
    // Informations personnelles
    firstName: z.string().min(2, { message: "Le prénom doit contenir au moins 2 caractères" }),
    lastName: z.string().min(2, { message: "Le nom doit contenir au moins 2 caractères" }),
    email: z.string().email({ message: "Format d'e-mail invalide" }),
    phone: z.string().min(1, { message: "Le numéro de téléphone est requis" }),
    country: z.string().optional(),

    // Sécurité
    password: z
      .string()
      .min(8, { message: "Le mot de passe doit contenir au moins 8 caractères" })
      .regex(/[A-Z]/, "Le mot de passe doit contenir au moins une lettre majuscule")
      .regex(/[a-z]/, "Le mot de passe doit contenir au moins une lettre minuscule")
      .regex(/\d/, "Le mot de passe doit contenir au moins un chiffre")
      .regex(/[!@#$%^&*(),.?":{}|<>]/, "Le mot de passe doit contenir au moins un caractère spécial"),
    confirmPassword: z.string(),

    // Informations de l'entreprise
    companyName: z.string().min(2, { message: "Le nom de l'entreprise est requis" }),
    industry: z.string().min(1, { message: "Veuillez sélectionner un secteur d'activité" }),
    companySize: z.string().min(1, { message: "Veuillez sélectionner la taille de l'entreprise" }),
    jobTitle: z.string().min(2, { message: "Le titre du poste est requis" }),
    plans: z.array(z.string()).min(1, { message: "Veuillez sélectionner au moins un plan" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  })
  .refine(
    (data) => {
      // Cette validation sera remplacée par la vérification dans onSubmit
      // car nous avons besoin d'accéder au store
      return true
    },
    {
      message: "Cet email est déjà utilisé par un autre client",
      path: ["email"],
    },
  )
  .refine(
    (data) => {
      // On accepte tous les numéros de téléphone
      return true
    },
    {
      message: "Le numéro de téléphone est invalide",
      path: ["phone"],
    },
  )

type FormValues = z.infer<typeof formSchema>

export default function UserRegistrationForm() {
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [isPersonalInfoValid, setIsPersonalInfoValid] = useState(false)
  const { addUser } = useUserStore()
  const router = useRouter()
  const { t } = useLanguage()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      country: "FR",
      phone: "",
      password: "",
      confirmPassword: "",
      companyName: "",
      industry: "",
      companySize: "",
      jobTitle: "",
      plans: [],
    },
    mode: "onChange",
  })

  const totalSteps = 3

  // Watch for changes in personal info fields
  useEffect(() => {
    const validatePersonalInfo = async () => {
      const result = await form.trigger(["firstName", "lastName", "email", "country", "phone"])
      setIsPersonalInfoValid(result)
    }
    validatePersonalInfo()
  }, [form])

  const nextStep = async () => {
    let isValid = false
    if (step === 1) {
      isValid = await form.trigger(["firstName", "lastName", "email", "country", "phone"])
    } else if (step === 2) {
      isValid = await form.trigger(["password", "confirmPassword"])
    } else {
      isValid = true // Pour l'étape 3, nous permettons toujours de passer à la soumission
    }

    if (isValid) {
      setStep((prevStep) => prevStep + 1)
    }
  }

  const prevStep = () => {
    if (step > 1) {
      setStep((prevStep) => prevStep - 1)
    }
  }

  // Modifier la fonction onSubmit pour vérifier si l'email existe déjà
  async function onSubmit(data: FormValues) {
    setIsSubmitting(true)

    try {
      // Vérifier si l'email existe déjà - Amélioration de la vérification
      const { users } = useUserStore.getState()
      console.log("Vérification d'email:", data.email)
      console.log(
        "Utilisateurs existants:",
        users.map((u) => u.email),
      )

      const emailExists = users.some((user) => user.email.toLowerCase().trim() === data.email.toLowerCase().trim())

      if (emailExists) {
        console.log("Email déjà utilisé:", data.email)
        form.setError("email", {
          type: "manual",
          message: "Cet email est déjà utilisé par un autre client",
        })
        toast.error("Cet email est déjà utilisé par un autre client")
        setIsSubmitting(false)
        return
      }

      // Vérification du numéro de téléphone désactivée
      // Nous acceptons tous les formats de numéros de téléphone

      // Ajouter l'utilisateur au store
      const { confirmPassword, ...userData } = data
      addUser(userData)
      console.log("Utilisateur ajouté avec succès:", userData)

      // Simuler un délai pour l'effet visuel
      await new Promise((resolve) => setTimeout(resolve, 1000))

      setIsSuccess(true)
      toast.success(t("register.success"))
    } catch (error) {
      console.error("Erreur lors de la soumission du formulaire:", error)
      toast.error("Une erreur est survenue lors de la création du compte")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return (
      <Card className="w-full border-accent">
        <CardContent className="pt-6 flex flex-col items-center justify-center min-h-[400px]">
          <CheckCircle2 className="h-16 w-16 text-green-500 mb-4" />
          <h2 className="text-2xl font-bold mb-2 text-primary">{t("register.success")}</h2>
          <p className="text-muted-foreground text-center mb-6">{t("register.successMessage")}</p>
          <div className="flex gap-4">
            <Button
              variant="outline"
              onClick={() => {
                form.reset()
                setStep(1)
                setIsSuccess(false)
              }}
            >
              {t("register.addAnother")}
            </Button>
            <Button className="bg-primary text-white hover:bg-primary/90" onClick={() => router.push("/admin")}>
              {t("register.viewClients")}
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full border-accent">
      <CardContent className="pt-6">
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {Array.from({ length: totalSteps }).map((_, index) => (
              <div key={index} className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${
                    step > index + 1
                      ? "bg-primary border-primary text-primary-foreground"
                      : step === index + 1
                        ? "border-primary text-primary"
                        : "border-muted-foreground text-muted-foreground"
                  }`}
                >
                  {step > index + 1 ? <CheckCircle2 className="h-5 w-5" /> : index + 1}
                </div>
                <span className="text-xs mt-1 text-muted-foreground">
                  {index === 0
                    ? t("register.personalInfo")
                    : index === 1
                      ? t("register.security")
                      : t("register.companyInfo")}
                </span>
              </div>
            ))}
          </div>
          <div className="relative w-full h-2 bg-muted rounded-full mt-2">
            <div
              className="absolute top-0 left-0 h-full bg-primary rounded-full transition-all duration-300"
              style={{ width: `${((step - 1) / (totalSteps - 1)) * 100}%` }}
            />
          </div>
        </div>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
              >
                {step === 1 && <PersonalInfoStep form={form} />}
                {step === 2 && <SecurityStep form={form} />}
                {step === 3 && <CompanyInfoStep form={form} />}
              </motion.div>
            </AnimatePresence>

            <div className="flex justify-between pt-4">
              {step > 1 ? (
                <Button type="button" variant="outline" onClick={prevStep} className="flex items-center">
                  <ArrowLeft className="mr-2 h-4 w-4" /> {t("register.previous")}
                </Button>
              ) : (
                <div></div>
              )}

              {step < totalSteps ? (
                <Button
                  type="button"
                  onClick={nextStep}
                  className="bg-primary text-white hover:bg-primary/90 flex items-center"
                >
                  {t("register.next")} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              ) : (
                <Button type="submit" disabled={isSubmitting} className="bg-primary text-white hover:bg-primary/90">
                  {isSubmitting ? t("register.creatingAccount") : t("register.createAccount")}
                </Button>
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}

