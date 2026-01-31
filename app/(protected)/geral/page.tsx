import { createClient } from "@/lib/supabase/server"
import { FolderCard } from "@/components/folder-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Users, Calculator, Calendar, FileText, DollarSign, TrendingUp, Clock, AlertCircle } from "lucide-react"

export default async function GeralPage() {
  const supabase = await createClient()
  
  // Buscar contagens do banco de dados
  const [
    { count: funcionariosCount },
    { count: eventosCount },
    { count: processosCount },
  ] = await Promise.all([
    supabase.from("funcionarios").select("*", { count: "exact", head: true }),
    supabase.from("eventos").select("*", { count: "exact", head: true }).eq("status", "pendente"),
    supabase.from("processos").select("*", { count: "exact", head: true }).eq("status", "em_andamento"),
  ])

  const folders = [
    {
      title: "Funcionarios",
      description: "Cadastro e gestao de funcionarios",
      icon: Users,
      href: "/rh/funcionarios",
      color: "bg-chart-1",
      count: funcionariosCount || 0,
    },
    {
      title: "Folha de Pagamento",
      description: "Calculos e relatorios de pagamento",
      icon: Calculator,
      href: "/rh/folha",
      color: "bg-chart-2",
    },
    {
      title: "Eventos",
      description: "Ferias, afastamentos e licencas",
      icon: Calendar,
      href: "/rh/eventos",
      color: "bg-chart-3",
      count: eventosCount || 0,
    },
    {
      title: "Protocolo",
      description: "Controle de documentos e tramitacoes",
      icon: FileText,
      href: "/protocolo",
      color: "bg-chart-4",
      count: processosCount || 0,
    },
    {
      title: "Financas",
      description: "Gestao financeira e pagamentos",
      icon: DollarSign,
      href: "/financas",
      color: "bg-chart-5",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Painel Geral</h1>
            <p className="text-sm text-muted-foreground">
              Bem-vindo ao Sistema Omega - Gestao de RH e Financas
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-muted-foreground">
              {new Date().toLocaleDateString("pt-BR", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>
        </div>
      </header>

      <div className="p-6">
        {/* Stats Cards */}
        <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-1/10">
                  <Users className="h-6 w-6 text-chart-1" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Funcionarios</p>
                  <p className="text-2xl font-bold text-foreground">{funcionariosCount || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-2/10">
                  <TrendingUp className="h-6 w-6 text-chart-2" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Folha Mensal</p>
                  <p className="text-2xl font-bold text-foreground">R$ 0,00</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-3/10">
                  <Clock className="h-6 w-6 text-chart-3" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Eventos Pendentes</p>
                  <p className="text-2xl font-bold text-foreground">{eventosCount || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-4/10">
                  <AlertCircle className="h-6 w-6 text-chart-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Processos Ativos</p>
                  <p className="text-2xl font-bold text-foreground">{processosCount || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Folders Section */}
        <div className="mb-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Modulos do Sistema</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {folders.map((folder) => (
              <FolderCard key={folder.href} {...folder} />
            ))}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="text-lg">Acoes Rapidas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-2 sm:grid-cols-2">
                <a
                  href="/rh/funcionarios/novo"
                  className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted"
                >
                  <Users className="h-5 w-5 text-chart-1" />
                  <span className="text-sm font-medium">Novo Funcionario</span>
                </a>
                <a
                  href="/rh/eventos/novo"
                  className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted"
                >
                  <Calendar className="h-5 w-5 text-chart-3" />
                  <span className="text-sm font-medium">Registrar Evento</span>
                </a>
                <a
                  href="/protocolo/novo"
                  className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted"
                >
                  <FileText className="h-5 w-5 text-chart-4" />
                  <span className="text-sm font-medium">Novo Protocolo</span>
                </a>
                <a
                  href="/rh/folha"
                  className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-muted"
                >
                  <Calculator className="h-5 w-5 text-chart-2" />
                  <span className="text-sm font-medium">Calcular Folha</span>
                </a>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="text-lg">Atividade Recente</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-center text-sm text-muted-foreground py-8">
                  Nenhuma atividade recente
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
