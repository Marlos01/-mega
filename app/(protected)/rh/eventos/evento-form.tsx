"use client"

import React from "react"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, AlertCircle } from "lucide-react"

interface Funcionario {
  id: string
  nome: string
  matricula: string
}

interface EventoFormProps {
  funcionarios: Funcionario[]
}

const tiposEvento = [
  { value: "ferias", label: "Ferias" },
  { value: "licenca_medica", label: "Licenca Medica" },
  { value: "licenca_maternidade", label: "Licenca Maternidade" },
  { value: "licenca_paternidade", label: "Licenca Paternidade" },
  { value: "afastamento", label: "Afastamento" },
  { value: "falta", label: "Falta" },
  { value: "folga", label: "Folga" },
  { value: "outro", label: "Outro" },
]

export function EventoForm({ funcionarios }: EventoFormProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const funcionarioIdFromUrl = searchParams.get("funcionario")

  const [formData, setFormData] = useState({
    funcionario_id: funcionarioIdFromUrl || "",
    tipo: "",
    data_inicio: "",
    data_fim: "",
    observacoes: "",
  })

  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSelectChange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      const supabase = createClient()

      if (!formData.funcionario_id || !formData.tipo || !formData.data_inicio || !formData.data_fim) {
        throw new Error("Preencha todos os campos obrigatorios")
      }

      if (new Date(formData.data_fim) < new Date(formData.data_inicio)) {
        throw new Error("A data final deve ser posterior a data inicial")
      }

      const { error } = await supabase.from("eventos").insert({
        funcionario_id: formData.funcionario_id,
        tipo: formData.tipo,
        data_inicio: formData.data_inicio,
        data_fim: formData.data_fim,
        observacoes: formData.observacoes || null,
        status: "pendente",
      })

      if (error) throw error

      router.push("/rh/eventos")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar evento")
    } finally {
      setIsLoading(false)
    }
  }

  const calcularDias = () => {
    if (formData.data_inicio && formData.data_fim) {
      const diff = new Date(formData.data_fim).getTime() - new Date(formData.data_inicio).getTime()
      return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1
    }
    return 0
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card className="max-w-2xl border-0 shadow-md">
        <CardHeader>
          <CardTitle>Dados do Evento</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="funcionario_id">Funcionario *</Label>
            <Select
              value={formData.funcionario_id}
              onValueChange={(v) => handleSelectChange("funcionario_id", v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um funcionario" />
              </SelectTrigger>
              <SelectContent>
                {funcionarios.map((func) => (
                  <SelectItem key={func.id} value={func.id}>
                    {func.nome} (Mat: {func.matricula})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="tipo">Tipo de Evento *</Label>
            <Select
              value={formData.tipo}
              onValueChange={(v) => handleSelectChange("tipo", v)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                {tiposEvento.map((tipo) => (
                  <SelectItem key={tipo.value} value={tipo.value}>
                    {tipo.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="data_inicio">Data Inicio *</Label>
              <Input
                id="data_inicio"
                name="data_inicio"
                type="date"
                value={formData.data_inicio}
                onChange={handleChange}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="data_fim">Data Fim *</Label>
              <Input
                id="data_fim"
                name="data_fim"
                type="date"
                value={formData.data_fim}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {calcularDias() > 0 && (
            <p className="text-sm text-muted-foreground">
              Total: <span className="font-semibold text-foreground">{calcularDias()} dia(s)</span>
            </p>
          )}

          <div className="space-y-2">
            <Label htmlFor="observacoes">Observacoes</Label>
            <Textarea
              id="observacoes"
              name="observacoes"
              value={formData.observacoes}
              onChange={handleChange}
              placeholder="Informacoes adicionais sobre o evento..."
              rows={4}
            />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="mt-6 flex justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/rh/eventos")}
          disabled={isLoading}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Salvando...
            </>
          ) : (
            "Registrar Evento"
          )}
        </Button>
      </div>
    </form>
  )
}
