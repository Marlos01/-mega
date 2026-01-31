import { createClient } from "@/lib/supabase/server"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { FolderCard } from "@/components/folder-card"
import { DollarSign, TrendingUp, TrendingDown, Calculator, FileText, CreditCard } from "lucide-react"

export default async function FinancasPage() {
  const supabase = await createClient()

  // Buscar totais de pagamentos do mês atual
  const now = new Date()
  const mesAtual = now.getMonth() + 1
  const anoAtual = now.getFullYear()

  const { data: pagamentos } = await supabase
    .from("pagamentos")
    .select("salario_bruto, salario_liquido, total_descontos, status")
    .eq("mes", mesAtual)
    .eq("ano", anoAtual)

  const totalBruto = pagamentos?.reduce((acc, p) => acc + (p.salario_bruto || 0), 0) || 0
  const totalLiquido = pagamentos?.reduce((acc, p) => acc + (p.salario_liquido || 0), 0) || 0
  const totalDescontos = pagamentos?.reduce((acc, p) => acc + (p.total_descontos || 0), 0) || 0
  const pagamentosPendentes = pagamentos?.filter(p => p.status !== "pago").length || 0

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const folders = [
    {
      title: "Folha de Pagamento",
      description: "Visualize e gerencie a folha de pagamento",
      icon: Calculator,
      href: "/rh/folha",
      color: "bg-chart-2",
    },
    {
      title: "Pagamentos Pendentes",
      description: "Pagamentos aguardando processamento",
      icon: CreditCard,
      href: "/rh/folha?tab=pagamentos",
      color: "bg-chart-4",
      count: pagamentosPendentes,
    },
    {
      title: "Relatorios",
      description: "Relatorios financeiros e de RH",
      icon: FileText,
      href: "/financas/relatorios",
      color: "bg-chart-1",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Financas</h1>
          <p className="text-sm text-muted-foreground">
            Gestao financeira e controle de pagamentos - {now.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
          </p>
        </div>
      </header>

      <div className="p-6">
        {/* Stats */}
        <div className="mb-8 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-2/10">
                  <TrendingUp className="h-6 w-6 text-chart-2" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Bruto</p>
                  <p className="text-2xl font-bold text-foreground">{formatCurrency(totalBruto)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-destructive/10">
                  <TrendingDown className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Descontos</p>
                  <p className="text-2xl font-bold text-foreground">{formatCurrency(totalDescontos)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-3/10">
                  <DollarSign className="h-6 w-6 text-chart-3" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Liquido</p>
                  <p className="text-2xl font-bold text-primary">{formatCurrency(totalLiquido)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-4/10">
                  <CreditCard className="h-6 w-6 text-chart-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pendentes</p>
                  <p className="text-2xl font-bold text-foreground">{pagamentosPendentes}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Folders */}
        <div className="mb-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">Modulos Financeiros</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {folders.map((folder) => (
              <FolderCard key={folder.href} {...folder} />
            ))}
          </div>
        </div>

        {/* Summary Card */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>Resumo do Mes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-4">
                <span className="text-muted-foreground">Total de Funcionarios na Folha</span>
                <span className="font-semibold">{pagamentos?.length || 0}</span>
              </div>
              <div className="flex items-center justify-between border-b pb-4">
                <span className="text-muted-foreground">Media Salarial</span>
                <span className="font-semibold">
                  {formatCurrency(pagamentos?.length ? totalLiquido / pagamentos.length : 0)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Percentual de Descontos</span>
                <span className="font-semibold">
                  {totalBruto > 0 ? ((totalDescontos / totalBruto) * 100).toFixed(1) : 0}%
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
