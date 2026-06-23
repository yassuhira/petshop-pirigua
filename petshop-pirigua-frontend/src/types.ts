export interface Categoria {
  id: number
  nome: string
}

export interface Produto {
  id: number
  nome: string
  categoria_id: number
  categoria_nome: string
  preco_custo: number
  preco_venda: number
  estoque_atual: number
  estoque_minimo: number
}

export interface ProdutoCreate {
  nome: string
  categoria_id: number
  preco_custo: number
  preco_venda: number
  estoque_atual: number
  estoque_minimo: number
}

export type TipoMovimentacao = "entrada" | "saida"
export type MotivoMovimentacao = "compra" | "venda" | "perda" | "ajuste"

export interface Movimentacao {
  id: number
  produto_id: number
  tipo: TipoMovimentacao
  quantidade: number
  motivo: MotivoMovimentacao
  criado_em: string
}

export interface MovimentacaoCreate {
  tipo: TipoMovimentacao
  quantidade: number
  motivo: MotivoMovimentacao
}

export interface ItemVenda {
  produto_id: number
  produto_nome: string
  quantidade: number
  preco_unitario: number
}

export interface Venda {
  id: number
  total: number
  criado_em: string
  itens: ItemVenda[]
}

export interface ItemVendaCreate {
  produto_id: number
  quantidade: number
}

export interface VendaCreate {
  itens: ItemVendaCreate[]
}

export interface Projecao {
  produto_id: number
  produto_nome: string
  estoque_atual: number
  consumo_medio_dia: number
  dias_restantes: number | null
}
