"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Form } from "@/components/ui/form"
import { PersonalInfoStep } from "@/components/steps/personal-info-step"
import { SecurityStep } from "@/components/steps/security-step"
import { CompanyInfoStep } from "@/components/steps/company-info-step"
import { ArrowLeft, ArrowRight } from "lucide-react"
import { AnimatePresence } from "framer-motion"
import { useUserStore } from "@/store/userStore"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { isPossiblePhoneNumber } from "react-phone-number-input"
import { useLanguage } from "@/contexts/LanguageContext"
import { Stepper } from "@/components/ui/navigation/stepper"
import { SuccessMessage } from "@/components/ui/feedback/success-message"
import { AnimatedFormStep } from "@/components/ui/forms/form-step"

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
    plans: z.array(z.string()).optional().default([]),
    selectedPlan: z.string().min(1, { message: "Veuillez sélectionner un plan" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Les mots de passe ne correspondent pas",
    path: ["confirmPassword"],
  })
  .refine(
    (data) => {
      if (!data.phone) return true
      try {
        return isPossiblePhoneNumber(data.phone)
      } catch (e) {
        return false
      }
    },
    {
      message: "Numéro de téléphone invalide pour le pays sélectionné",
      path: ["phone"],
    },
  )

type FormValues = z.infer<typeof formSchema>

export default function UserRegistrationForm() {
  const [step, setStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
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
      selectedPlan: "",
    },
    mode: "onChange",
  })

  const steps = [t("register.personalInfo"), t("register.security"), t("register.companyInfo")]

  const nextStep = async () => {
    let isValid = false
    if (step === 1) {
      isValid = await form.trigger(["firstName", "lastName", "email", "country", "phone"])
    } else if (step === 2) {
      isValid = await form.trigger(["password", "confirmPassword"])
    } else {
      isValid = true 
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

  async function onSubmit(data: FormValues) {
    setIsSubmitting(true)

    try {
      // Get users directly from the store without calling a hook inside the function
      const users = useUserStore.getState().users
      const emailExists = users.some((user) => user.email.toLowerCase().trim() === data.email.toLowerCase().trim())

      // Rest of the function remains the same
      if (emailExists) {
        form.setError("email", {
          type: "manual",
          message: "Cet email est déjà utilisé par un autre client",
        })
        toast.error("Cet email est déjà utilisé par un autre client")
        setIsSubmitting(false)
        return
      }

      // Vérifier que le numéro de téléphone est valide pour le pays
      if (data.phone && !isPossiblePhoneNumber(data.phone)) {
        form.setError("phone", {
          type: "manual",
          message: "Numéro de téléphone invalide pour le pays sélectionné",
        })
        setIsSubmitting(false)
        return
      }

      // Ajouter l'utilisateur au store
      const { confirmPassword, ...userData } = data

      // Convert selectedPlan to plans array
      if (data.selectedPlan) {
        userData.plans = [data.selectedPlan]
      } else {
        userData.plans = []
      }

      addUser(userData)

      // Simuler un délai pour l'effet visuel
      await new Promise((resolve) => setTimeout(resolve, 1000))

      setIsSuccess(true)
      toast.success(t("register.success"))
    } catch (error) {
      // Erreur silencieuse en production
      toast.error("Une erreur est survenue lors de la création du compte")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSuccess) {
    return (
      <SuccessMessage
        title={t("register.success")}
        message={t("register.successMessage")}
        primaryAction={{
          label: t("register.viewClients"),
          onClick: () => router.push("/admin"),
        }}
        secondaryAction={{
          label: t("register.addAnother"),
          onClick: () => {
            form.reset()
            setStep(1)
            setIsSuccess(false)
          },
        }}
      />
    )
  }

  return (
    <Card className="w-full border-accent">
      <CardContent className="pt-6">
        <Stepper steps={steps} currentStep={step} />

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <AnimatePresence mode="wait">
              <AnimatedFormStep title="" isActive={step === 1}>
                <PersonalInfoStep form={form} />
              </AnimatedFormStep>

              <AnimatedFormStep title="" isActive={step === 2}>
                <SecurityStep form={form} />
              </AnimatedFormStep>

              <AnimatedFormStep title="" isActive={step === 3}>
                <CompanyInfoStep form={form} />
              </AnimatedFormStep>
            </AnimatePresence>

            <div className="flex justify-between pt-4">
              {step > 1 ? (
                <Button type="button" variant="outline" onClick={prevStep} className="flex items-center">
                  <ArrowLeft className="mr-2 h-4 w-4" /> {t("register.previous")}
                </Button>
              ) : (
                <div></div>
              )}

              {step < steps.length ? (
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

