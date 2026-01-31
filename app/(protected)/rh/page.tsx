import { createClient } from "@/lib/supabase/server"
import { FolderCard } from "@/components/folder-card"
import { Card, CardContent } from "@/components/ui/card"
import { Users, Calculator, Calendar, TrendingUp } from "lucide-react"

export default async function RHPage() {
  const supabase = await createClient()

  const [
    { count: funcionariosCount },
    { count: eventosCount },
  ] = await Promise.all([
    supabase.from("funcionarios").select("*", { count: "exact", head: true }).eq("status", "ativo"),
    supabase.from("eventos").select("*", { count: "exact", head: true }).eq("status", "pendente"),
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
      description: "Ferias, licencas e afastamentos",
      icon: Calendar,
      href: "/rh/eventos",
      color: "bg-chart-3",
      count: eventosCount || 0,
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Recursos Humanos</h1>
          <p className="text-sm text-muted-foreground">
            Gestao de pessoas, folha de pagamento e eventos
          </p>
        </div>
      </header>

      <div className="p-6">
        {/* Stats */}
        <div className="mb-8 grid gap-4 md:grid-cols-3">
          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-1/10">
                  <Users className="h-6 w-6 text-chart-1" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Funcionarios Ativos</p>
                  <p className="text-2xl font-bold text-foreground">{funcionariosCount || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-3/10">
                  <Calendar className="h-6 w-6 text-chart-3" />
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
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-2/10">
                  <TrendingUp className="h-6 w-6 text-chart-2" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Folha do Mes</p>
                  <p className="text-2xl font-bold text-foreground">-</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Folders */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-foreground">Modulos de RH</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {folders.map((folder) => (
              <FolderCard key={folder.href} {...folder} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
