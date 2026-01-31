"use client"

import React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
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
import { ArrowLeft, Loader2, AlertCircle } from "lucide-react"
import Link from "next/link"

const setores = [
  "Recursos Humanos",
  "Financeiro",
  "Administrativo",
  "Juridico",
  "Comercial",
  "Operacional",
  "Diretoria",
]

export default function NovoProcessoPage() {
  const router = useRouter()

  const [formData, setFormData] = useState({
    assunto: "",
    interessado: "",
    setor_origem: "",
    descricao: "",
    prioridade: "normal",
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

  const gerarNumeroProtocolo = () => {
    const ano = new Date().getFullYear()
    const random = Math.floor(Math.random() * 100000).toString().padStart(5, "0")
    return `${ano}/${random}`
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      const supabase = createClient()

      if (!formData.assunto || !formData.interessado || !formData.setor_origem) {
        throw new Error("Preencha todos os campos obrigatorios")
      }

      const numero = gerarNumeroProtocolo()

      const { error } = await supabase.from("processos").insert({
        numero,
        assunto: formData.assunto,
        interessado: formData.interessado,
        setor_origem: formData.setor_origem,
        setor_atual: formData.setor_origem,
        descricao: formData.descricao || null,
        prioridade: formData.prioridade,
        status: "em_andamento",
      })

      if (error) throw error

      router.push("/protocolo")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao criar processo")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card px-6 py-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/protocolo">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-foreground">Novo Processo</h1>
            <p className="text-sm text-muted-foreground">
              Cadastre um novo processo no sistema de protocolo
            </p>
          </div>
        </div>
      </header>

      <div className="p-6">
        <form onSubmit={handleSubmit}>
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Card className="max-w-2xl border-0 shadow-md">
            <CardHeader>
              <CardTitle>Dados do Processo</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="assunto">Assunto *</Label>
                <Input
                  id="assunto"
                  name="assunto"
                  value={formData.assunto}
                  onChange={handleChange}
                  placeholder="Assunto do processo"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="interessado">Interessado *</Label>
                <Input
                  id="interessado"
                  name="interessado"
                  value={formData.interessado}
                  onChange={handleChange}
                  placeholder="Nome do interessado"
                  required
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="setor_origem">Setor de Origem *</Label>
                  <Select
                    value={formData.setor_origem}
                    onValueChange={(v) => handleSelectChange("setor_origem", v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o setor" />
                    </SelectTrigger>
                    <SelectContent>
                      {setores.map((setor) => (
                        <SelectItem key={setor} value={setor}>
                          {setor}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="prioridade">Prioridade</Label>
                  <Select
                    value={formData.prioridade}
                    onValueChange={(v) => handleSelectChange("prioridade", v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="baixa">Baixa</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="alta">Alta</SelectItem>
                      <SelectItem value="urgente">Urgente</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="descricao">Descricao</Label>
                <Textarea
                  id="descricao"
                  name="descricao"
                  value={formData.descricao}
                  onChange={handleChange}
                  placeholder="Descricao detalhada do processo..."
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
              onClick={() => router.push("/protocolo")}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Criando...
                </>
              ) : (
                "Criar Processo"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
