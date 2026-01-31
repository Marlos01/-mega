"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { OmegaAnimation } from "@/components/omega-animation"
import { createClient } from "@/lib/supabase/client"

export default function HomePage() {
  const router = useRouter()
  const [showAnimation, setShowAnimation] = useState(true)
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      
      setIsChecking(false)
      
      if (user) {
        // Usuário já logado, redireciona após animação
        setShowAnimation(true)
      } else {
        // Usuário não logado, mostra animação e vai para login
        setShowAnimation(true)
      }
    }

    checkAuth()
  }, [])

  const handleAnimationComplete = async () => {
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    
    if (user) {
      router.push("/geral")
    } else {
      router.push("/auth/login")
    }
  }

  if (isChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-omega-dark">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary-foreground border-t-transparent" />
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-omega-dark">
      {showAnimation && (
        <OmegaAnimation onComplete={handleAnimationComplete} />
      )}
    </main>
  )
}
