import { Loader2, Minus, Plus, Search, ShoppingCart, Trash2 } from "lucide-react"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { ApiError, api } from "@/lib/api"
import { formatCurrency } from "@/lib/format"
import type { Produto } from "@/types"

interface ItemCarrinho {
  produto: Produto
  quantidade: number
}

export function NovaVendaDialog({ produtos, onSaved }: { produtos: Produto[]; onSaved: () => void }) {
  const [open, setOpen] = useState(false)
  const [busca, setBusca] = useState("")
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>([])
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  const produtosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    const disponiveis = produtos.filter((p) => p.estoque_atual > 0)
    if (!termo) return disponiveis.slice(0, 6)
    return disponiveis.filter((p) => p.nome.toLowerCase().includes(termo)).slice(0, 6)
  }, [produtos, busca])

  const total = carrinho.reduce((soma, item) => soma + item.produto.preco_venda * item.quantidade, 0)

  function adicionar(produto: Produto) {
    setCarrinho((atual) => {
      const existente = atual.find((i) => i.produto.id === produto.id)
      if (existente) {
        if (existente.quantidade >= produto.estoque_atual) return atual
        return atual.map((i) =>
          i.produto.id === produto.id ? { ...i, quantidade: i.quantidade + 1 } : i,
        )
      }
      return [...atual, { produto, quantidade: 1 }]
    })
  }

  function alterarQuantidade(produtoId: number, delta: number) {
    setCarrinho((atual) =>
      atual
        .map((item) =>
          item.produto.id === produtoId
            ? { ...item, quantidade: Math.min(item.produto.estoque_atual, item.quantidade + delta) }
            : item,
        )
        .filter((item) => item.quantidade > 0),
    )
  }

  function remover(produtoId: number) {
    setCarrinho((atual) => atual.filter((i) => i.produto.id !== produtoId))
  }

  function resetar() {
    setCarrinho([])
    setBusca("")
    setErro(null)
  }

  async function finalizarVenda() {
    setSalvando(true)
    setErro(null)
    try {
      await api.vendas.criar({
        itens: carrinho.map((item) => ({ produto_id: item.produto.id, quantidade: item.quantidade })),
      })
      setOpen(false)
      resetar()
      onSaved()
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Não foi possível finalizar a venda")
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        setOpen(v)
        if (!v) resetar()
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <ShoppingCart /> Nova venda
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Nova venda</DialogTitle>
          <DialogDescription>Adicione produtos ao carrinho e finalize a venda.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar produto..."
              className="pl-9"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            {produtosFiltrados.length === 0 ? (
              <p className="py-2 text-sm text-muted-foreground">Nenhum produto disponível encontrado.</p>
            ) : (
              produtosFiltrados.map((produto) => (
                <button
                  key={produto.id}
                  type="button"
                  onClick={() => adicionar(produto)}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-left text-sm transition-colors hover:bg-hover"
                >
                  <div>
                    <p className="font-medium text-foreground">{produto.nome}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatCurrency(produto.preco_venda)} · {produto.estoque_atual} disponíveis
                    </p>
                  </div>
                  <Plus className="size-4 text-primary" />
                </button>
              ))
            )}
          </div>

          {carrinho.length > 0 && (
            <div className="rounded-lg bg-hover p-3">
              <p className="mb-2 text-sm font-medium text-foreground">Carrinho</p>
              <div className="flex flex-col gap-2">
                {carrinho.map((item) => (
                  <div key={item.produto.id} className="flex items-center justify-between gap-2 text-sm">
                    <span className="min-w-0 flex-1 truncate text-foreground">{item.produto.nome}</span>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => alterarQuantidade(item.produto.id, -1)}
                        className="flex size-6 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-surface"
                      >
                        <Minus className="size-3" />
                      </button>
                      <span className="w-5 text-center text-foreground">{item.quantidade}</span>
                      <button
                        type="button"
                        onClick={() => alterarQuantidade(item.produto.id, 1)}
                        disabled={item.quantidade >= item.produto.estoque_atual}
                        className="flex size-6 items-center justify-center rounded-md border border-border text-muted-foreground hover:bg-surface disabled:opacity-40"
                      >
                        <Plus className="size-3" />
                      </button>
                      <span className="w-16 text-right font-medium text-foreground">
                        {formatCurrency(item.produto.preco_venda * item.quantidade)}
                      </span>
                      <button
                        type="button"
                        onClick={() => remover(item.produto.id)}
                        className="text-muted-foreground hover:text-primary"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                <span className="text-sm font-medium text-foreground">Total</span>
                <span className="text-base font-semibold text-foreground">{formatCurrency(total)}</span>
              </div>
            </div>
          )}

          {erro && <p className="text-sm text-primary">{erro}</p>}

          <Button onClick={finalizarVenda} disabled={carrinho.length === 0 || salvando}>
            {salvando && <Loader2 className="animate-spin" />}
            Finalizar venda
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
