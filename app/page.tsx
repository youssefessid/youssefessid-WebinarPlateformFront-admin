import { redirect } from "next/navigation"

export default function Home() {
  // For now, redirect to sign-in page
  // Later we'll implement authentication check here
  redirect("/sign-in")

  return null
}
