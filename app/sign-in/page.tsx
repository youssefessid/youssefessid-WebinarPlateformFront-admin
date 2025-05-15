import type { Metadata } from "next"
import { SignInForm } from "@/components/auth/sign-in-form"
import { SignInHeader } from "@/components/auth/sign-in-header"
import { SignInFooter } from "@/components/auth/sign-in-footer"

export const metadata: Metadata = {
  title: "Sign In - Webinova",
  description: "Sign in to your Webinova account",
}

export default function SignInPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SignInHeader />
      <div className="flex flex-1 items-center justify-center bg-background p-4">
        <div className="w-full max-w-md">
          <SignInForm />
        </div>
      </div>
      <SignInFooter />
    </div>
  )
}
