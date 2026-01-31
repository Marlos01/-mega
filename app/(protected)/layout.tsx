import React from "react"
import { redirect } from "next/navigation"
import { createClient } from "@/lib/supabase/server"
import { AppShell } from "@/components/app-shell"

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect("/auth/login")
  }

  const userData = {
    email: user.email,
    nome: user.user_metadata?.nome || user.email?.split("@")[0],
  }

  return <AppShell user={userData}>{children}</AppShell>
}
