import type {
  Categoria,
  Movimentacao,
  MovimentacaoCreate,
  Produto,
  ProdutoCreate,
  Projecao,
  Venda,
  VendaCreate,
} from "@/types"

const API_URL =
  import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? "http://localhost:8000" : "")

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: { "Content-Type": "application/json" },
      ...init,
    })
  } catch {
    throw new ApiError(
      "Não foi possível falar com o servidor. Confira se a API está rodando.",
      0,
    )
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new ApiError(body?.detail ?? "Erro inesperado na API", response.status)
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export const api = {
  categorias: {
    listar: () => request<Categoria[]>("/categorias"),
  },
  produtos: {
    listar: (estoqueBaixo = false) =>
      request<Produto[]>(`/produtos${estoqueBaixo ? "?estoque_baixo=true" : ""}`),
    obter: (id: number) => request<Produto>(`/produtos/${id}`),
    criar: (produto: ProdutoCreate) =>
      request<Produto>("/produtos", {
        method: "POST",
        body: JSON.stringify(produto),
      }),
    atualizar: (id: number, produto: Partial<ProdutoCreate>) =>
      request<Produto>(`/produtos/${id}`, {
        method: "PUT",
        body: JSON.stringify(produto),
      }),
    registrarMovimentacao: (id: number, mov: MovimentacaoCreate) =>
      request<Movimentacao>(`/produtos/${id}/movimentacoes`, {
        method: "POST",
        body: JSON.stringify(mov),
      }),
  },
  vendas: {
    listar: (limite = 50) => request<Venda[]>(`/vendas?limite=${limite}`),
    obter: (id: number) => request<Venda>(`/vendas/${id}`),
    criar: (venda: VendaCreate) =>
      request<Venda>("/vendas", {
        method: "POST",
        body: JSON.stringify(venda),
      }),
  },
  relatorios: {
    projecao: (dias = 30) => request<Projecao[]>(`/relatorios/projecao?dias=${dias}`),
  },
}
