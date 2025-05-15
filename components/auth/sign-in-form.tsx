"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { toast } from "sonner"
import { useLanguage } from "@/components/language/language-provider"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { login } from "@/services/auth-service"
import { setAuthTokens, storeUserData } from "@/lib/auth"
import { getUserFromToken } from "@/lib/auth"
import { Card, CardDescription, CardHeader, CardTitle } from "../ui/card"
import { Logo } from "../logo"
//
const formSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, { message: "Password is required" }),
})

export function SignInForm() {
  const { t } = useLanguage()
  const router = useRouter()

  const [isLoading, setIsLoading] = useState(false)

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  })

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true)
    try {
      const response = await login(values.email, values.password)

   
      setAuthTokens(response.access_token, response.refresh_token)

    
      const user = getUserFromToken()
      if (user) {
        storeUserData(user)
      }

      toast.success(t("auth.success"), {
        description: t("auth.welcome"),
      })
//
      router.push("/admin")
    } catch (error: any) {
      console.error("Login Error:", error)
      toast.error(t("auth.error"), {
        description: error.response?.data?.message || t("auth.invalidCredentials"),
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-[400px] rounded-2xl shadow-lg">
      <CardHeader className="space-y-2">
        <div className="flex items-center gap-2">
          <Logo size={32} />
          <CardTitle className="text-2xl font-bold">
            <span className="text-[#e6156e]">Webi</span>
            <span className="text-[#00d4b8]">nova</span>
          </CardTitle>
        </div>
        <CardDescription className="text-gray-600">{t("auth.signIn")}</CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 px-6 pb-6">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium">{t("auth.email")}</FormLabel>
                <FormControl>
                  <Input
                    placeholder="email@example.com"
                    className="rounded-lg bg-gray-100 border-none focus:ring-2 focus:ring-[#00d4b8]"
                    {...field}
                  />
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
                <FormLabel className="text-sm font-medium">{t("auth.password")}</FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    className="rounded-lg bg-gray-100 border-none focus:ring-2 focus:ring-[#00d4b8]"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            type="submit"
            className="w-full rounded-lg bg-[#2a7466] hover:bg-[#226057] text-white"
            disabled={isLoading}
          >
            {isLoading ? t("auth.signingIn") : t("auth.signIn")}
          </Button>
        </form>
      </Form>
    </Card>
  )
}
