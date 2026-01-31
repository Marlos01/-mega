import { createClient } from "@/lib/supabase/server"
import { FuncionarioForm } from "../funcionario-form"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

export default async function NovoFuncionarioPage() {
  const supabase = await createClient()
  
  const { data: cargos } = await supabase
    .from("cargos")
    .select("id, nome, departamento, salario_base")
    .order("nome")

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/rh/funcionarios">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Novo Funcionario</h1>
            <p className="text-sm text-muted-foreground">
              Preencha os dados para cadastrar um novo funcionario
            </p>
          </div>
        </div>
      </header>

      <div className="p-6">
        <FuncionarioForm cargos={cargos || []} />
      </div>
    </div>
  )
}
