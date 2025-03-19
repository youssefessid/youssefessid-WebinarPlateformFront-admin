"use client"

import { useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { LogIn, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useLanguage } from "@/contexts/LanguageContext"
import { toast } from "sonner"

const formSchema = z.object({
  email: z.string().email({ message: "Adresse e-mail invalide" }),
  password: z.string().min(8, { message: "Le mot de passe doit contenir au moins 8 caractères" }),
  rememberMe: z.boolean().optional(),
})

type FormValues = z.infer<typeof formSchema>

// Demo credentials for testing
const DEMO_EMAIL = "webinaire@gmail.com"
const DEMO_PASSWORD = "admin123"

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()
  const { t } = useLanguage()

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  })

  async function onSubmit(data: FormValues) {
    setIsLoading(true)
    try {
      // For demo purposes, check against hardcoded credentials
      // In a real app, this would be an API call to your authentication service
      if (data.email === DEMO_EMAIL && data.password === DEMO_PASSWORD) {
        // Set authentication state
        localStorage.setItem("isLoggedIn", "true")

        // Show success message
        toast.success(t("auth.loginSuccess") || "Login successful")

        // Redirect to dashboard
        router.push("/dashboard")
      } else {
        // Show error for invalid credentials
        toast.error(t("auth.invalidCredentials") || "Invalid email or password")
        form.setError("email", { message: " " })
        form.setError("password", { message: t("auth.invalidCredentials") || "Invalid email or password" })
      }
    } catch (error) {
      console.error("Login error:", error)
      toast.error(t("auth.loginError") || "An error occurred during login")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full border-accent">
      <CardHeader className="bg-secondary text-secondary-foreground rounded-t-lg">
        <CardTitle className="text-xl">{t("auth.login")}</CardTitle>
        <CardDescription className="text-secondary-foreground/80">
          {t("auth.loginSubtitle") || "Enter your credentials to access your account"}
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("auth.email")}</FormLabel>
                  <FormControl>
                    <Input placeholder="email@exemple.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("auth.password")}</FormLabel>
                  <FormControl>
                    <Input type={showPassword ? "text" : "password"} placeholder="........" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="rememberMe"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>{t("auth.rememberMe")}</FormLabel>
                  </div>
                </FormItem>
              )}
            />



            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 flex items-center justify-center gap-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{t("auth.loginProcessing")}</span>
                </>
              ) : (
                <>
                  <LogIn className="h-4 w-4" />
                  <span>{t("auth.loginButton")}</span>
                </>
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="flex flex-col space-y-2">
        <div className="text-sm text-muted-foreground">
          {t("auth.noAccount")}{" "}
          <Link href="/inscription" className="text-primary hover:underline">
            {t("auth.signup")}
          </Link>
        </div>
        <div className="text-sm text-muted-foreground">
          <Link href="#" className="text-primary hover:underline">
            {t("auth.forgotPassword")}
          </Link>
        </div>
      </CardFooter>
    </Card>
  )
}

