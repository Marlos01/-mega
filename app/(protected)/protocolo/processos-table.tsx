"use client"

import { useRouter } from "next/navigation"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { MoreHorizontal, Eye, Plus, FileText, Archive } from "lucide-react"
import Link from "next/link"

interface Processo {
  id: string
  numero: string
  assunto: string
  interessado: string
  setor_origem: string
  setor_atual: string
  status: string
  prioridade: string
  created_at: string
  tramitacoes: { count: number }[]
}

interface ProcessosTableProps {
  processos: Processo[]
}

export function ProcessosTable({ processos }: ProcessosTableProps) {
  const router = useRouter()

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-BR")
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      em_andamento: { label: "Em Andamento", variant: "secondary" },
      concluido: { label: "Concluido", variant: "default" },
      arquivado: { label: "Arquivado", variant: "outline" },
      cancelado: { label: "Cancelado", variant: "destructive" },
    }
    const config = variants[status] || { label: status, variant: "outline" }
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  const getPrioridadeBadge = (prioridade: string) => {
    const colors: Record<string, string> = {
      baixa: "bg-chart-3/10 text-chart-3",
      normal: "bg-chart-1/10 text-chart-1",
      alta: "bg-chart-4/10 text-chart-4",
      urgente: "bg-destructive/10 text-destructive",
    }
    return (
      <span className={`rounded px-2 py-1 text-xs font-medium capitalize ${colors[prioridade] || ""}`}>
        {prioridade}
      </span>
    )
  }

  if (processos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
        <FileText className="mb-4 h-12 w-12 text-muted-foreground/50" />
        <h3 className="mb-2 text-lg font-semibold">Nenhum processo encontrado</h3>
        <p className="mb-4 text-sm text-muted-foreground">
          Crie um novo processo para comecar
        </p>
        <Button asChild>
          <Link href="/protocolo/novo">Novo Processo</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Numero</TableHead>
            <TableHead>Assunto</TableHead>
            <TableHead>Interessado</TableHead>
            <TableHead>Setor Atual</TableHead>
            <TableHead>Prioridade</TableHead>
            <TableHead>Tramitacoes</TableHead>
            <TableHead>Data</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {processos.map((processo) => (
            <TableRow key={processo.id}>
              <TableCell className="font-mono font-medium">
                {processo.numero}
              </TableCell>
              <TableCell className="max-w-[200px] truncate">
                {processo.assunto}
              </TableCell>
              <TableCell>{processo.interessado}</TableCell>
              <TableCell>{processo.setor_atual}</TableCell>
              <TableCell>{getPrioridadeBadge(processo.prioridade)}</TableCell>
              <TableCell>
                <span className="font-medium">{processo.tramitacoes?.[0]?.count || 0}</span>
              </TableCell>
              <TableCell>{formatDate(processo.created_at)}</TableCell>
              <TableCell>{getStatusBadge(processo.status)}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon">
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Acoes</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem asChild>
                      <Link href={`/protocolo/${processo.id}`}>
                        <Eye className="mr-2 h-4 w-4" />
                        Ver Detalhes
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href={`/protocolo/${processo.id}/tramitar`}>
                        <Plus className="mr-2 h-4 w-4" />
                        Nova Tramitacao
                      </Link>
                    </DropdownMenuItem>
                    {processo.status === "em_andamento" && (
                      <DropdownMenuItem>
                        <Archive className="mr-2 h-4 w-4" />
                        Arquivar
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
