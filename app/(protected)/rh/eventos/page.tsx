import { createClient } from "@/lib/supabase/server"
import { EventosTable } from "./eventos-table"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Plus, Calendar, Clock, CheckCircle, XCircle } from "lucide-react"
import Link from "next/link"

export default async function EventosPage() {
  const supabase = await createClient()

  const { data: eventos } = await supabase
    .from("eventos")
    .select(`
      *,
      funcionario:funcionarios(id, nome, matricula)
    `)
    .order("data_inicio", { ascending: false })

  // Filtrar eventos por status
  const pendentes = eventos?.filter(e => e.status === "pendente") || []
  const aprovados = eventos?.filter(e => e.status === "aprovado") || []
  const rejeitados = eventos?.filter(e => e.status === "rejeitado") || []
  const concluidos = eventos?.filter(e => e.status === "concluido") || []

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Eventos</h1>
            <p className="text-sm text-muted-foreground">
              Gerencie ferias, licencas e afastamentos
            </p>
          </div>
          <Button asChild>
            <Link href="/rh/eventos/novo">
              <Plus className="mr-2 h-4 w-4" />
              Novo Evento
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
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-4/10">
                  <Clock className="h-6 w-6 text-chart-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pendentes</p>
                  <p className="text-2xl font-bold text-foreground">{pendentes.length}</p>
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
                  <p className="text-sm font-medium text-muted-foreground">Aprovados</p>
                  <p className="text-2xl font-bold text-foreground">{aprovados.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-destructive/10">
                  <XCircle className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Rejeitados</p>
                  <p className="text-2xl font-bold text-foreground">{rejeitados.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
                  <Calendar className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Concluidos</p>
                  <p className="text-2xl font-bold text-foreground">{concluidos.length}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pendentes" className="space-y-6">
          <TabsList>
            <TabsTrigger value="pendentes">
              Pendentes ({pendentes.length})
            </TabsTrigger>
            <TabsTrigger value="aprovados">
              Aprovados ({aprovados.length})
            </TabsTrigger>
            <TabsTrigger value="todos">
              Todos ({eventos?.length || 0})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pendentes">
            <EventosTable eventos={pendentes} showActions />
          </TabsContent>

          <TabsContent value="aprovados">
            <EventosTable eventos={aprovados} />
          </TabsContent>

          <TabsContent value="todos">
            <EventosTable eventos={eventos || []} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
