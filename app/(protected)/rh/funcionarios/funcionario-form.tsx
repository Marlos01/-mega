"use client"

import React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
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

interface Cargo {
  id: string
  nome: string
  departamento: string
  salario_base: number
}

interface FuncionarioFormProps {
  cargos: Cargo[]
  funcionario?: {
    id: string
    matricula: string
    nome: string
    cpf: string
    rg: string | null
    data_nascimento: string | null
    email: string
    telefone: string | null
    endereco: string | null
    data_admissao: string
    cargo_id: string | null
    banco: string | null
    agencia: string | null
    conta: string | null
    pix: string | null
    status: string
  }
}

export function FuncionarioForm({ cargos, funcionario }: FuncionarioFormProps) {
  const router = useRouter()
  const isEditing = !!funcionario

  const [formData, setFormData] = useState({
    matricula: funcionario?.matricula || "",
    nome: funcionario?.nome || "",
    cpf: funcionario?.cpf || "",
    rg: funcionario?.rg || "",
    data_nascimento: funcionario?.data_nascimento || "",
    email: funcionario?.email || "",
    telefone: funcionario?.telefone || "",
    endereco: funcionario?.endereco || "",
    data_admissao: funcionario?.data_admissao || new Date().toISOString().split("T")[0],
    cargo_id: funcionario?.cargo_id || "",
    banco: funcionario?.banco || "",
    agencia: funcionario?.agencia || "",
    conta: funcionario?.conta || "",
    pix: funcionario?.pix || "",
    status: funcionario?.status || "ativo",
  })

  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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

      // Validações
      if (!formData.nome || !formData.cpf || !formData.email || !formData.matricula) {
        throw new Error("Preencha todos os campos obrigatorios")
      }

      // Remover formatação do CPF
      const cpfNumeros = formData.cpf.replace(/\D/g, "")
      if (cpfNumeros.length !== 11) {
        throw new Error("CPF invalido")
      }

      const dataToSave = {
        ...formData,
        cpf: cpfNumeros,
        cargo_id: formData.cargo_id || null,
        rg: formData.rg || null,
        data_nascimento: formData.data_nascimento || null,
        telefone: formData.telefone || null,
        endereco: formData.endereco || null,
        banco: formData.banco || null,
        agencia: formData.agencia || null,
        conta: formData.conta || null,
        pix: formData.pix || null,
      }

      if (isEditing) {
        const { error } = await supabase
          .from("funcionarios")
          .update(dataToSave)
          .eq("id", funcionario.id)

        if (error) throw error
      } else {
        const { error } = await supabase.from("funcionarios").insert(dataToSave)
        if (error) {
          if (error.message.includes("duplicate")) {
            throw new Error("Ja existe um funcionario com esta matricula ou CPF")
          }
          throw error
        }
      }

      router.push("/rh/funcionarios")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao salvar funcionario")
    } finally {
      setIsLoading(false)
    }
  }

  const formatCPF = (value: string) => {
    const nums = value.replace(/\D/g, "").slice(0, 11)
    return nums
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2")
  }

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Dados Pessoais */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>Dados Pessoais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="matricula">Matricula *</Label>
                <Input
                  id="matricula"
                  name="matricula"
                  value={formData.matricula}
                  onChange={handleChange}
                  placeholder="Ex: 001"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v) => handleSelectChange("status", v)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ativo">Ativo</SelectItem>
                    <SelectItem value="ferias">Ferias</SelectItem>
                    <SelectItem value="afastado">Afastado</SelectItem>
                    <SelectItem value="demitido">Demitido</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nome">Nome completo *</Label>
              <Input
                id="nome"
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                placeholder="Nome completo do funcionario"
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="cpf">CPF *</Label>
                <Input
                  id="cpf"
                  name="cpf"
                  value={formatCPF(formData.cpf)}
                  onChange={(e) =>
                    handleChange({
                      ...e,
                      target: { ...e.target, value: e.target.value, name: "cpf" },
                    })
                  }
                  placeholder="000.000.000-00"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rg">RG</Label>
                <Input
                  id="rg"
                  name="rg"
                  value={formData.rg}
                  onChange={handleChange}
                  placeholder="RG do funcionario"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="data_nascimento">Data de Nascimento</Label>
              <Input
                id="data_nascimento"
                name="data_nascimento"
                type="date"
                value={formData.data_nascimento}
                onChange={handleChange}
              />
            </div>
          </CardContent>
        </Card>

        {/* Contato */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>Contato</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="email@empresa.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="telefone">Telefone</Label>
              <Input
                id="telefone"
                name="telefone"
                value={formData.telefone}
                onChange={handleChange}
                placeholder="(00) 00000-0000"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="endereco">Endereco</Label>
              <Input
                id="endereco"
                name="endereco"
                value={formData.endereco}
                onChange={handleChange}
                placeholder="Endereco completo"
              />
            </div>
          </CardContent>
        </Card>

        {/* Dados Profissionais */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>Dados Profissionais</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="data_admissao">Data de Admissao *</Label>
              <Input
                id="data_admissao"
                name="data_admissao"
                type="date"
                value={formData.data_admissao}
                onChange={handleChange}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cargo_id">Cargo</Label>
              <Select
                value={formData.cargo_id}
                onValueChange={(v) => handleSelectChange("cargo_id", v)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um cargo" />
                </SelectTrigger>
                <SelectContent>
                  {cargos.map((cargo) => (
                    <SelectItem key={cargo.id} value={cargo.id}>
                      {cargo.nome} - {cargo.departamento}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Dados Bancarios */}
        <Card className="border-0 shadow-md">
          <CardHeader>
            <CardTitle>Dados Bancarios</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="banco">Banco</Label>
              <Input
                id="banco"
                name="banco"
                value={formData.banco}
                onChange={handleChange}
                placeholder="Nome do banco"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="agencia">Agencia</Label>
                <Input
                  id="agencia"
                  name="agencia"
                  value={formData.agencia}
                  onChange={handleChange}
                  placeholder="0000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="conta">Conta</Label>
                <Input
                  id="conta"
                  name="conta"
                  value={formData.conta}
                  onChange={handleChange}
                  placeholder="00000-0"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="pix">Chave PIX</Label>
              <Input
                id="pix"
                name="pix"
                value={formData.pix}
                onChange={handleChange}
                placeholder="CPF, email, telefone ou chave aleatoria"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <div className="mt-6 flex justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/rh/funcionarios")}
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
          ) : isEditing ? (
            "Salvar Alteracoes"
          ) : (
            "Cadastrar Funcionario"
          )}
        </Button>
      </div>
    </form>
  )
}
