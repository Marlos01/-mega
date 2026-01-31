"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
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
import { MoreHorizontal, CheckCircle, XCircle, Eye, FileText } from "lucide-react"

interface Pagamento {
  id: string
  mes: number
  ano: number
  salario_base: number
  salario_bruto: number
  salario_liquido: number
  inss: number
  irrf: number
  total_descontos: number
  horas_extras: number
  valor_horas_extras: number
  status: string
  funcionario: {
    id: string
    nome: string
    matricula: string
  }
}

interface PagamentosTableProps {
  pagamentos: Pagamento[]
}

export function PagamentosTable({ pagamentos }: PagamentosTableProps) {
  const router = useRouter()
  const [isUpdating, setIsUpdating] = useState<string | null>(null)

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const updateStatus = async (id: string, status: string) => {
    setIsUpdating(id)
    try {
      const supabase = createClient()
      await supabase
        .from("pagamentos")
        .update({ status, data_pagamento: status === "pago" ? new Date().toISOString() : null })
        .eq("id", id)
      
      router.refresh()
    } finally {
      setIsUpdating(null)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      calculado: { label: "Calculado", variant: "secondary" },
      aprovado: { label: "Aprovado", variant: "default" },
      pago: { label: "Pago", variant: "outline" },
      cancelado: { label: "Cancelado", variant: "destructive" },
    }
    const config = variants[status] || { label: status, variant: "outline" }
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  if (pagamentos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
        <FileText className="mb-4 h-12 w-12 text-muted-foreground/50" />
        <h3 className="mb-2 text-lg font-semibold">Nenhum pagamento encontrado</h3>
        <p className="text-sm text-muted-foreground">
          Calcule a folha de pagamento para ver os registros aqui
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-lg border bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Funcionario</TableHead>
            <TableHead className="text-right">Salario Base</TableHead>
            <TableHead className="text-right">Horas Extras</TableHead>
            <TableHead className="text-right">Bruto</TableHead>
            <TableHead className="text-right">INSS</TableHead>
            <TableHead className="text-right">IRRF</TableHead>
            <TableHead className="text-right">Liquido</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {pagamentos.map((pagamento) => (
            <TableRow key={pagamento.id}>
              <TableCell>
                <div>
                  <p className="font-medium">{pagamento.funcionario.nome}</p>
                  <p className="text-sm text-muted-foreground">
                    Mat: {pagamento.funcionario.matricula}
                  </p>
                </div>
              </TableCell>
              <TableCell className="text-right font-mono">
                {formatCurrency(pagamento.salario_base)}
              </TableCell>
              <TableCell className="text-right">
                <div>
                  <p className="font-mono">{pagamento.horas_extras}h</p>
                  <p className="text-sm text-muted-foreground">
                    {formatCurrency(pagamento.valor_horas_extras)}
                  </p>
                </div>
              </TableCell>
              <TableCell className="text-right font-mono">
                {formatCurrency(pagamento.salario_bruto)}
              </TableCell>
              <TableCell className="text-right font-mono text-destructive">
                -{formatCurrency(pagamento.inss)}
              </TableCell>
              <TableCell className="text-right font-mono text-destructive">
                -{formatCurrency(pagamento.irrf)}
              </TableCell>
              <TableCell className="text-right font-mono font-semibold text-primary">
                {formatCurrency(pagamento.salario_liquido)}
              </TableCell>
              <TableCell>{getStatusBadge(pagamento.status)}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" disabled={isUpdating === pagamento.id}>
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Acoes</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Eye className="mr-2 h-4 w-4" />
                      Ver Detalhes
                    </DropdownMenuItem>
                    {pagamento.status === "calculado" && (
                      <DropdownMenuItem onClick={() => updateStatus(pagamento.id, "aprovado")}>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Aprovar
                      </DropdownMenuItem>
                    )}
                    {pagamento.status === "aprovado" && (
                      <DropdownMenuItem onClick={() => updateStatus(pagamento.id, "pago")}>
                        <CheckCircle className="mr-2 h-4 w-4" />
                        Marcar como Pago
                      </DropdownMenuItem>
                    )}
                    {pagamento.status !== "cancelado" && pagamento.status !== "pago" && (
                      <DropdownMenuItem 
                        className="text-destructive"
                        onClick={() => updateStatus(pagamento.id, "cancelado")}
                      >
                        <XCircle className="mr-2 h-4 w-4" />
                        Cancelar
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
