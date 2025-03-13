"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { useLanguage } from "@/contexts/LanguageContext"

const formSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, { message: "Le nom du plan doit contenir au moins 2 caractères" }),
  description: z.string().min(10, { message: "La description doit contenir au moins 10 caractères" }),
  price: z.number().min(0, { message: "Le prix doit être un nombre positif" }),
  features: z.string().min(1, { message: "Ajoutez au moins une fonctionnalité" }),
  color: z.string().optional(),
})

export type PlanFormValues = z.infer<typeof formSchema>

interface AddPlanFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (values: PlanFormValues) => void
  initialData?: PlanFormValues
  isEditing?: boolean
}

export function AddPlanForm({ open, onOpenChange, onSubmit, initialData, isEditing = false }: AddPlanFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { t, language } = useLanguage()

  const form = useForm<PlanFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: initialData || {
      id: "",
      name: "",
      description: "",
      price: 0,
      features: "",
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
    },
  })

  async function handleSubmit(values: PlanFormValues) {
    setIsSubmitting(true)
    try {
      await onSubmit(values)
    } finally {
      setIsSubmitting(false)
      onOpenChange(false)
      form.reset()
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? t("plans.editPlan") : t("plans.addPlan")}</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("plans.planName")}</FormLabel>
                  <FormControl>
                    <Input placeholder={language === "en" ? "Ex: Premium Plan" : "Ex: Plan Premium"} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("plans.description")}</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={language === "en" ? "Briefly describe the plan" : "Décrivez brièvement le plan"}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="price"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("plans.monthlyPrice")}</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(Number.parseFloat(e.target.value))}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="features"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("plans.features")}</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder={
                        language === "en" ? "List features, one per line" : "Listez les fonctionnalités, une par ligne"
                      }
                      {...field}
                      rows={5}
                    />
                  </FormControl>
                  <FormDescription>{t("plans.featuresDescription")}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="mt-6">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                {t("users.cancel")}
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting
                  ? isEditing
                    ? t("plans.modifying")
                    : t("plans.adding")
                  : isEditing
                    ? t("plans.modify")
                    : t("plans.addPlan")}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

