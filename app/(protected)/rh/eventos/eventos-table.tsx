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

interface Evento {
  id: string
  tipo: string
  data_inicio: string
  data_fim: string
  observacoes: string | null
  status: string
  funcionario: {
    id: string
    nome: string
    matricula: string
  }
}

interface EventosTableProps {
  eventos: Evento[]
  showActions?: boolean
}

const tipoLabels: Record<string, string> = {
  ferias: "Ferias",
  licenca_medica: "Licenca Medica",
  licenca_maternidade: "Licenca Maternidade",
  licenca_paternidade: "Licenca Paternidade",
  afastamento: "Afastamento",
  falta: "Falta",
  folga: "Folga",
  outro: "Outro",
}

export function EventosTable({ eventos, showActions = false }: EventosTableProps) {
  const router = useRouter()
  const [isUpdating, setIsUpdating] = useState<string | null>(null)

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("pt-BR")
  }

  const calcularDias = (inicio: string, fim: string) => {
    const diff = new Date(fim).getTime() - new Date(inicio).getTime()
    return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1
  }

  const updateStatus = async (id: string, status: string) => {
    setIsUpdating(id)
    try {
      const supabase = createClient()
      await supabase
        .from("eventos")
        .update({ status })
        .eq("id", id)
      
      router.refresh()
    } finally {
      setIsUpdating(null)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
      pendente: { label: "Pendente", variant: "secondary" },
      aprovado: { label: "Aprovado", variant: "default" },
      rejeitado: { label: "Rejeitado", variant: "destructive" },
      concluido: { label: "Concluido", variant: "outline" },
    }
    const config = variants[status] || { label: status, variant: "outline" }
    return <Badge variant={config.variant}>{config.label}</Badge>
  }

  const getTipoBadge = (tipo: string) => {
    return (
      <Badge variant="outline" className="font-normal">
        {tipoLabels[tipo] || tipo}
      </Badge>
    )
  }

  if (eventos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-16">
        <FileText className="mb-4 h-12 w-12 text-muted-foreground/50" />
        <h3 className="mb-2 text-lg font-semibold">Nenhum evento encontrado</h3>
        <p className="text-sm text-muted-foreground">
          Registre um novo evento para comecar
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
            <TableHead>Tipo</TableHead>
            <TableHead>Periodo</TableHead>
            <TableHead>Dias</TableHead>
            <TableHead>Observacoes</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="w-[50px]"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {eventos.map((evento) => (
            <TableRow key={evento.id}>
              <TableCell>
                <div>
                  <p className="font-medium">{evento.funcionario.nome}</p>
                  <p className="text-sm text-muted-foreground">
                    Mat: {evento.funcionario.matricula}
                  </p>
                </div>
              </TableCell>
              <TableCell>{getTipoBadge(evento.tipo)}</TableCell>
              <TableCell>
                <div className="text-sm">
                  <p>{formatDate(evento.data_inicio)}</p>
                  <p className="text-muted-foreground">ate {formatDate(evento.data_fim)}</p>
                </div>
              </TableCell>
              <TableCell>
                <span className="font-medium">
                  {calcularDias(evento.data_inicio, evento.data_fim)}
                </span>
              </TableCell>
              <TableCell className="max-w-[200px] truncate">
                {evento.observacoes || "-"}
              </TableCell>
              <TableCell>{getStatusBadge(evento.status)}</TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" disabled={isUpdating === evento.id}>
                      <MoreHorizontal className="h-4 w-4" />
                      <span className="sr-only">Acoes</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem>
                      <Eye className="mr-2 h-4 w-4" />
                      Ver Detalhes
                    </DropdownMenuItem>
                    {showActions && evento.status === "pendente" && (
                      <>
                        <DropdownMenuItem onClick={() => updateStatus(evento.id, "aprovado")}>
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Aprovar
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className="text-destructive"
                          onClick={() => updateStatus(evento.id, "rejeitado")}
                        >
                          <XCircle className="mr-2 h-4 w-4" />
                          Rejeitar
                        </DropdownMenuItem>
                      </>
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
