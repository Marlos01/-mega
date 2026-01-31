import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { FuncionarioForm } from "../../funcionario-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function EditarFuncionarioPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const [{ data: funcionario }, { data: cargos }] = await Promise.all([
    supabase.from("funcionarios").select("*").eq("id", id).single(),
    supabase.from("cargos").select("id, nome, departamento, salario_base").order("nome"),
  ])

  if (!funcionario) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href={`/rh/funcionarios/${id}`}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Editar Funcionario</h1>
            <p className="text-sm text-muted-foreground">
              {funcionario.nome} - Matricula: {funcionario.matricula}
            </p>
          </div>
        </div>
      </header>

      <div className="p-6">
        <FuncionarioForm cargos={cargos || []} funcionario={funcionario} />
      </div>
    </div>
  )
}
