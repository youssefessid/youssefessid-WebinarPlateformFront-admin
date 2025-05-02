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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useLanguage } from "@/contexts/LanguageContext"
import { PlanType } from "@/types/Plan"

export interface PlanFormValues {
  id?: number | string
  planType: PlanType
  maxTeamMembers: number
  maxWebinars: number
  price: number
  description: string
  features?: string
  color?: string
}

const formSchema = z.object({
  planType: z.nativeEnum(PlanType),
  maxTeamMembers: z.number().min(0, { message: "Team members must be a positive number" }),
  maxWebinars: z.number().min(0, { message: "Webinars must be a positive number" }),
  price: z.number().min(0, { message: "Price must be a positive number" }),
  description: z.string().min(1, { message: "Description is required" }),
  features: z.string().optional(),
  color: z.string().optional(),
})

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
      planType: PlanType.BASIC,
      maxTeamMembers: 5,
      maxWebinars: 1,
      price: 50,
      description: "",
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
              name="planType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("plans.planType")}</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={t("plans.selectPlanType")} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value={PlanType.BASIC}>Basic</SelectItem>
                      <SelectItem value={PlanType.PREMIUM}>Pro</SelectItem>
                      <SelectItem value={PlanType.ENTERPRISE}>Enterprise</SelectItem>
                    </SelectContent>
                  </Select>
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
                      placeholder={language === "en" ? "Enter plan description" : "Entrez la description du plan"}
                      {...field}
                      rows={3}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="maxTeamMembers"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("plans.maxTeamMembers")}</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="maxWebinars"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("plans.maxWebinars")}</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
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
                    <Input type="number" {...field} onChange={(e) => field.onChange(Number(e.target.value))} />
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
