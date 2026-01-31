import { createClient } from "@/lib/supabase/server"
import { FolhaCalculator } from "./folha-calculator"
import { PagamentosTable } from "./pagamentos-table"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Calculator, FileText, TrendingUp, Users } from "lucide-react"

export default async function FolhaPage() {
  const supabase = await createClient()

  // Buscar funcionários ativos
  const { data: funcionarios } = await supabase
    .from("funcionarios")
    .select(`
      id,
      matricula,
      nome,
      cargo:cargos(id, nome, salario_base)
    `)
    .eq("status", "ativo")
    .order("nome")

  // Buscar pagamentos do mês atual
  const now = new Date()
  const mesAtual = now.getMonth() + 1
  const anoAtual = now.getFullYear()

  const { data: pagamentos } = await supabase
    .from("pagamentos")
    .select(`
      *,
      funcionario:funcionarios(id, nome, matricula)
    `)
    .eq("mes", mesAtual)
    .eq("ano", anoAtual)
    .order("created_at", { ascending: false })

  // Calcular totais
  const totalBruto = pagamentos?.reduce((acc, p) => acc + (p.salario_bruto || 0), 0) || 0
  const totalLiquido = pagamentos?.reduce((acc, p) => acc + (p.salario_liquido || 0), 0) || 0
  const totalDescontos = pagamentos?.reduce((acc, p) => acc + (p.total_descontos || 0), 0) || 0

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Folha de Pagamento</h1>
          <p className="text-sm text-muted-foreground">
            Calculos e gestao de pagamentos - {now.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}
          </p>
        </div>
      </header>

      <div className="p-6">
        {/* Stats */}
        <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="border-0 shadow-md">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-chart-1/10">
                  <Users className="h-6 w-6 text-chart-1" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Funcionarios</p>
                  <p className="text-2xl font-bold text-foreground">{funcionarios?.length || 0}</p>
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
                  <Calculator className="h-6 w-6 text-destructive" />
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
                  <FileText className="h-6 w-6 text-chart-3" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Liquido</p>
                  <p className="text-2xl font-bold text-primary">{formatCurrency(totalLiquido)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="calcular" className="space-y-6">
          <TabsList>
            <TabsTrigger value="calcular">Calcular Folha</TabsTrigger>
            <TabsTrigger value="pagamentos">Pagamentos</TabsTrigger>
          </TabsList>

          <TabsContent value="calcular">
            <FolhaCalculator funcionarios={funcionarios || []} mesAtual={mesAtual} anoAtual={anoAtual} />
          </TabsContent>

          <TabsContent value="pagamentos">
            <PagamentosTable pagamentos={pagamentos || []} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
