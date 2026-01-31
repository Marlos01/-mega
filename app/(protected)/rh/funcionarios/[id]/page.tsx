import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Pencil, Calendar, DollarSign } from "lucide-react"
import Link from "next/link"

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function FuncionarioPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()

  const { data: funcionario, error } = await supabase
    .from("funcionarios")
    .select(`
      *,
      cargo:cargos(id, nome, vinculo, salario_contratual)
    `)
    .eq("id", id)
    .single()

  if (error || !funcionario) {
    notFound()
  }

  const formatCPF = (cpf: string) => {
    return cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4")
  }

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-BR")
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      ativo: { label: "Ativo", variant: "default" },
      ferias: { label: "Ferias", variant: "secondary" },
      afastado: { label: "Afastado", variant: "outline" },
      demitido: { label: "Demitido", variant: "destructive" },
    }
    const config = variants[status] || { label: status, variant: "outline" }
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/rh/funcionarios">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold text-foreground">{funcionario.nome}</h1>
                {getStatusBadge(funcionario.status)}
              </div>
              <p className="text-sm text-muted-foreground">
                Matricula: {funcionario.matricula}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" asChild>
              <Link href={`/rh/eventos/novo?funcionario=${funcionario.id}`}>
                <Calendar className="mr-2 h-4 w-4" />
                Registrar Evento
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href={`/rh/folha?funcionario=${funcionario.id}`}>
                <DollarSign className="mr-2 h-4 w-4" />
                Ver Pagamentos
              </Link>
            </Button>
            <Button asChild>
              <Link href={`/rh/funcionarios/${funcionario.id}/editar`}>
                <Pencil className="mr-2 h-4 w-4" />
                Editar
              </Link>
            </Button>
          </div>
        </div>
      </header>

      <div className="p-6">
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Dados Pessoais */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>Dados Pessoais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">CPF</p>
                  <p className="font-mono">{formatCPF(funcionario.cpf)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">RG</p>
                  <p>{funcionario.rg || "-"}</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Data de Nascimento</p>
                <p>{funcionario.data_nascimento ? formatDate(funcionario.data_nascimento) : "-"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Contato */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>Contato</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Email</p>
                <p>{funcionario.email}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Telefone</p>
                <p>{funcionario.telefone || "-"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Endereco</p>
                <p>{funcionario.endereco || "-"}</p>
              </div>
            </CardContent>
          </Card>

          {/* Dados Profissionais */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>Dados Profissionais</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Data de Admissao</p>
                  <p>{formatDate(funcionario.data_admissao)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Cargo</p>
                  <p>{funcionario.cargo?.nome || "-"}</p>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Vinculo</p>
                  <p>{funcionario.cargo?.vinculo || "-"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Salario Contratual</p>
                  <p className="text-lg font-semibold text-primary">
                    {funcionario.cargo?.salario_contratual
                      ? formatCurrency(funcionario.cargo.salario_contratual)
                      : "-"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dados Bancarios */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle>Dados Bancarios</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Banco</p>
                <p>{funcionario.banco || "-"}</p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Agencia</p>
                  <p className="font-mono">{funcionario.agencia || "-"}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Conta</p>
                  <p className="font-mono">{funcionario.conta || "-"}</p>
                </div>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Chave PIX</p>
                <p className="font-mono">{funcionario.pix || "-"}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
