import type { Venda } from "@/types"

export interface DiaSerie {
  data: string
  label: string
  vendas: number
  faturamento: number
}

/** Agrega vendas por dia, dos últimos `dias` dias (incluindo hoje), em ordem cronológica. */
export function buildSerieDiaria(vendas: Venda[], dias = 14): DiaSerie[] {
  const porDia = new Map<string, { vendas: number; faturamento: number }>()

  for (const venda of vendas) {
    const chave = venda.criado_em.slice(0, 10) // YYYY-MM-DD
    const atual = porDia.get(chave) ?? { vendas: 0, faturamento: 0 }
    atual.vendas += 1
    atual.faturamento += venda.total
    porDia.set(chave, atual)
  }

  const resultado: DiaSerie[] = []
  const hoje = new Date()
  for (let i = dias - 1; i >= 0; i--) {
    const dia = new Date(hoje)
    dia.setUTCDate(dia.getUTCDate() - i)
    const chave = dia.toISOString().slice(0, 10)
    const valores = porDia.get(chave) ?? { vendas: 0, faturamento: 0 }
    resultado.push({
      data: chave,
      label: new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(dia),
      vendas: valores.vendas,
      faturamento: Math.round(valores.faturamento * 100) / 100,
    })
  }
  return resultado
}

export interface ProdutoVendido {
  nome: string
  quantidade: number
}

/** Top N produtos por quantidade vendida, olhando os itens de cada venda. */
export function buildTopProdutos(vendas: Venda[], top = 5): ProdutoVendido[] {
  const porProduto = new Map<string, number>()
  for (const venda of vendas) {
    for (const item of venda.itens) {
      porProduto.set(item.produto_nome, (porProduto.get(item.produto_nome) ?? 0) + item.quantidade)
    }
  }
  return [...porProduto.entries()]
    .map(([nome, quantidade]) => ({ nome, quantidade }))
    .sort((a, b) => b.quantidade - a.quantidade)
    .slice(0, top)
}

/** Variação percentual entre dois valores. Retorna null se não dá pra calcular (base zero). */
export function variacaoPercentual(atual: number, anterior: number): number | null {
  if (anterior === 0) return atual > 0 ? null : 0
  return Math.round(((atual - anterior) / anterior) * 1000) / 10
}
