"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Calculator, AlertCircle, CheckCircle } from "lucide-react"

interface Funcionario {
  id: string
  matricula: string
  nome: string
  cargo: {
    id: string
    nome: string
    salario_base: number
  } | null
}

interface FolhaCalculatorProps {
  funcionarios: Funcionario[]
  mesAtual: number
  anoAtual: number
}

// Tabela INSS 2024
const tabelaINSS = [
  { limite: 1412.00, aliquota: 0.075 },
  { limite: 2666.68, aliquota: 0.09 },
  { limite: 4000.03, aliquota: 0.12 },
  { limite: 7786.02, aliquota: 0.14 },
]

// Tabela IRRF 2024
const tabelaIRRF = [
  { limite: 2259.20, aliquota: 0, deducao: 0 },
  { limite: 2826.65, aliquota: 0.075, deducao: 169.44 },
  { limite: 3751.05, aliquota: 0.15, deducao: 381.44 },
  { limite: 4664.68, aliquota: 0.225, deducao: 662.77 },
  { limite: Infinity, aliquota: 0.275, deducao: 896.00 },
]

function calcularINSS(salarioBruto: number): number {
  let inss = 0
  let salarioRestante = salarioBruto
  let faixaAnterior = 0

  for (const faixa of tabelaINSS) {
    if (salarioRestante <= 0) break
    
    const baseFaixa = Math.min(salarioRestante, faixa.limite - faixaAnterior)
    inss += baseFaixa * faixa.aliquota
    salarioRestante -= baseFaixa
    faixaAnterior = faixa.limite
  }

  return Math.min(inss, 908.85) // Teto INSS 2024
}

function calcularIRRF(salarioBruto: number, inss: number, dependentes: number): number {
  const deducaoDependente = 189.59
  const baseCalculo = salarioBruto - inss - (dependentes * deducaoDependente)

  if (baseCalculo <= 0) return 0

  for (const faixa of tabelaIRRF) {
    if (baseCalculo <= faixa.limite) {
      const irrf = (baseCalculo * faixa.aliquota) - faixa.deducao
      return Math.max(0, irrf)
    }
  }

  return 0
}

export function FolhaCalculator({ funcionarios, mesAtual, anoAtual }: FolhaCalculatorProps) {
  const router = useRouter()
  const [selectedFuncionarios, setSelectedFuncionarios] = useState<string[]>([])
  const [mes, setMes] = useState(mesAtual.toString())
  const [ano, setAno] = useState(anoAtual.toString())
  const [dependentes, setDependentes] = useState<Record<string, number>>({})
  const [horasExtras, setHorasExtras] = useState<Record<string, number>>({})
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const toggleFuncionario = (id: string) => {
    setSelectedFuncionarios(prev =>
      prev.includes(id)
        ? prev.filter(f => f !== id)
        : [...prev, id]
    )
  }

  const selectAll = () => {
    if (selectedFuncionarios.length === funcionarios.length) {
      setSelectedFuncionarios([])
    } else {
      setSelectedFuncionarios(funcionarios.map(f => f.id))
    }
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value)
  }

  const handleCalcular = async () => {
    if (selectedFuncionarios.length === 0) {
      setError("Selecione pelo menos um funcionario")
      return
    }

    setIsLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const supabase = createClient()
      const pagamentos = []

      for (const funcId of selectedFuncionarios) {
        const func = funcionarios.find(f => f.id === funcId)
        if (!func?.cargo?.salario_base) continue

        const salarioBase = func.cargo.salario_base
        const horas = horasExtras[funcId] || 0
        const deps = dependentes[funcId] || 0

        // Calcular hora extra (50% a mais)
        const valorHoraExtra = (salarioBase / 220) * 1.5 * horas
        const salarioBruto = salarioBase + valorHoraExtra

        // Calcular descontos
        const inss = calcularINSS(salarioBruto)
        const irrf = calcularIRRF(salarioBruto, inss, deps)
        const totalDescontos = inss + irrf
        const salarioLiquido = salarioBruto - totalDescontos

        pagamentos.push({
          funcionario_id: funcId,
          mes: parseInt(mes),
          ano: parseInt(ano),
          salario_base: salarioBase,
          horas_extras: horas,
          valor_horas_extras: valorHoraExtra,
          inss,
          irrf,
          outros_descontos: 0,
          total_descontos: totalDescontos,
          salario_bruto: salarioBruto,
          salario_liquido: salarioLiquido,
          status: "calculado",
        })
      }

      // Inserir pagamentos
      const { error: insertError } = await supabase
        .from("pagamentos")
        .insert(pagamentos)

      if (insertError) {
        if (insertError.message.includes("duplicate")) {
          throw new Error("Ja existem pagamentos calculados para este periodo")
        }
        throw insertError
      }

      setSuccess(`Folha calculada com sucesso para ${pagamentos.length} funcionario(s)`)
      setSelectedFuncionarios([])
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao calcular folha")
    } finally {
      setIsLoading(false)
    }
  }

  const meses = [
    { value: "1", label: "Janeiro" },
    { value: "2", label: "Fevereiro" },
    { value: "3", label: "Marco" },
    { value: "4", label: "Abril" },
    { value: "5", label: "Maio" },
    { value: "6", label: "Junho" },
    { value: "7", label: "Julho" },
    { value: "8", label: "Agosto" },
    { value: "9", label: "Setembro" },
    { value: "10", label: "Outubro" },
    { value: "11", label: "Novembro" },
    { value: "12", label: "Dezembro" },
  ]

  return (
    <div className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert className="border-chart-3 bg-chart-3/10">
          <CheckCircle className="h-4 w-4 text-chart-3" />
          <AlertDescription className="text-chart-3">{success}</AlertDescription>
        </Alert>
      )}

      {/* Configurações */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <CardTitle>Configuracoes do Calculo</CardTitle>
          <CardDescription>Selecione o periodo e os funcionarios para calcular a folha</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label>Mes</Label>
              <Select value={mes} onValueChange={setMes}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {meses.map(m => (
                    <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Ano</Label>
              <Input
                type="number"
                value={ano}
                onChange={(e) => setAno(e.target.value)}
                min="2020"
                max="2030"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Funcionários */}
      <Card className="border-0 shadow-md">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Funcionarios</CardTitle>
              <CardDescription>
                {selectedFuncionarios.length} de {funcionarios.length} selecionados
              </CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={selectAll}>
              {selectedFuncionarios.length === funcionarios.length ? "Desmarcar Todos" : "Selecionar Todos"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {funcionarios.length === 0 ? (
            <p className="py-8 text-center text-muted-foreground">
              Nenhum funcionario ativo encontrado
            </p>
          ) : (
            <div className="space-y-3">
              {funcionarios.map((func) => (
                <div
                  key={func.id}
                  className="flex items-center gap-4 rounded-lg border p-4"
                >
                  <Checkbox
                    checked={selectedFuncionarios.includes(func.id)}
                    onCheckedChange={() => toggleFuncionario(func.id)}
                  />
                  <div className="flex-1">
                    <p className="font-medium">{func.nome}</p>
                    <p className="text-sm text-muted-foreground">
                      {func.cargo?.nome || "Sem cargo"} - {func.cargo?.salario_base ? formatCurrency(func.cargo.salario_base) : "-"}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-24">
                      <Label className="text-xs">Dependentes</Label>
                      <Input
                        type="number"
                        min="0"
                        value={dependentes[func.id] || 0}
                        onChange={(e) => setDependentes(prev => ({
                          ...prev,
                          [func.id]: parseInt(e.target.value) || 0
                        }))}
                        className="h-8"
                      />
                    </div>
                    <div className="w-24">
                      <Label className="text-xs">Horas Extras</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.5"
                        value={horasExtras[func.id] || 0}
                        onChange={(e) => setHorasExtras(prev => ({
                          ...prev,
                          [func.id]: parseFloat(e.target.value) || 0
                        }))}
                        className="h-8"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Botão Calcular */}
      <div className="flex justify-end">
        <Button
          size="lg"
          onClick={handleCalcular}
          disabled={isLoading || selectedFuncionarios.length === 0}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Calculando...
            </>
          ) : (
            <>
              <Calculator className="mr-2 h-4 w-4" />
              Calcular Folha
            </>
          )}
        </Button>
      </div>
    </div>
  )
}
