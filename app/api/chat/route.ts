import {
  consumeStream,
  convertToModelMessages,
  streamText,
  type UIMessage,
} from "ai"

export const maxDuration = 30

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json()

  const result = streamText({
    model: "deepseek/deepseek-chat",
    system: `Voce e o Assistente Omega, um assistente de IA especializado em gestao de recursos humanos e financas empresariais.

Voce ajuda usuarios com:
- Duvidas sobre folha de pagamento, calculos de INSS, IRRF, ferias, 13o salario
- Gestao de funcionarios, admissoes, demissoes, documentacao
- Processos de protocolo e tramitacao de documentos
- Legislacao trabalhista brasileira (CLT)
- Boas praticas de RH e gestao de pessoas
- Relatorios e analises financeiras de RH

Seja sempre profissional, claro e objetivo nas respostas. 
Use linguagem formal mas acessivel.
Quando necessario, cite a legislacao relevante.
Se nao souber algo, admita e sugira onde buscar a informacao.

Responda sempre em portugues brasileiro.`,
    messages: await convertToModelMessages(messages),
    abortSignal: req.signal,
  })

  return result.toUIMessageStreamResponse({
    originalMessages: messages,
    consumeSseStream: consumeStream,
  })
}
