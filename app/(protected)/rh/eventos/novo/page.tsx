import { createClient } from "@/lib/supabase/server"
import { EventoForm } from "../evento-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function NovoEventoPage() {
  const supabase = await createClient()

  const { data: funcionarios } = await supabase
    .from("funcionarios")
    .select("id, nome, matricula")
    .eq("status", "ativo")
    .order("nome")

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/rh/eventos">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Novo Evento</h1>
            <p className="text-sm text-muted-foreground">
              Registre ferias, licencas ou afastamentos
            </p>
          </div>
        </div>
      </header>

      <div className="p-6">
        <EventoForm funcionarios={funcionarios || []} />
      </div>
    </div>
  )
}
