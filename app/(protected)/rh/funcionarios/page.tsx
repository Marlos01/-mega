import { createClient } from "@/lib/supabase/server"
import { FuncionariosTable } from "./funcionarios-table"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Plus, Search, Download, Upload } from "lucide-react"
import Link from "next/link"

export default async function FuncionariosPage() {
  const supabase = await createClient()
  
  const { data: funcionarios, error } = await supabase
    .from("funcionarios")
    .select(`
      *,
      cargo:cargos(id, nome, salario_base)
    `)
    .order("nome")

  if (error) {
    console.log("[v0] Error fetching funcionarios:", error)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Funcionarios</h1>
            <p className="text-sm text-muted-foreground">
              Gerencie o cadastro de funcionarios da empresa
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm">
              <Upload className="mr-2 h-4 w-4" />
              Importar
            </Button>
            <Button variant="outline" size="sm">
              <Download className="mr-2 h-4 w-4" />
              Exportar
            </Button>
            <Button asChild size="sm">
              <Link href="/rh/funcionarios/novo">
                <Plus className="mr-2 h-4 w-4" />
                Novo Funcionario
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6">
        {/* Search and Filters */}
        <div className="mb-6 flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar funcionarios..."
              className="pl-10"
            />
          </div>
        </div>

        {/* Table */}
        <FuncionariosTable funcionarios={funcionarios || []} />
      </div>
    </div>
  )
}
