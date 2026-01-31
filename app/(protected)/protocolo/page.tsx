import { createClient } from "@/lib/supabase/server"
import { ProcessosTable } from "./processos-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Plus, Search, FileText, Clock, CheckCircle, Archive } from "lucide-react"
import Link from "next/link"

export default async function ProtocoloPage() {
  const supabase = await createClient()

  const { data: processos } = await supabase
    .from("processos")
    .select(`
      *,
      tramitacoes(count)
    `)
    .order("created_at", { ascending: false })

  // Contagem por status
  const emAndamento = processos?.filter(p => p.status === "em_andamento").length || 0
  const concluidos = processos?.filter(p => p.status === "concluido").length || 0
  const arquivados = processos?.filter(p => p.status === "arquivado").length || 0

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Protocolo</h1>
            <p className="text-sm text-muted-foreground">
              Controle de processos e tramitacoes
            </p>
          </div>
          <Button asChild>
            <Link href="/protocolo/novo">
              <Plus className="mr-2 h-4 w-4" />
              Novo Processo
            </Link>
          </Button>
        </div>
      </header>

      <div className="p-6">
        {/* Stats */}
        <div className="mb-6 grid gap-4 md:grid-cols-4">
          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-1/10">
                  <FileText className="h-6 w-6 text-chart-1" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total</p>
                  <p className="text-2xl font-bold text-foreground">{processos?.length || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-4/10">
                  <Clock className="h-6 w-6 text-chart-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Em Andamento</p>
                  <p className="text-2xl font-bold text-foreground">{emAndamento}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-3/10">
                  <CheckCircle className="h-6 w-6 text-chart-3" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Concluidos</p>
                  <p className="text-2xl font-bold text-foreground">{concluidos}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
                  <Archive className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Arquivados</p>
                  <p className="text-2xl font-bold text-foreground">{arquivados}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <div className="mb-6 flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar por numero ou assunto..."
              className="pl-10"
            />
          </div>
        </div>

        {/* Table */}
        <ProcessosTable processos={processos || []} />
      </div>
    </div>
  )
}
