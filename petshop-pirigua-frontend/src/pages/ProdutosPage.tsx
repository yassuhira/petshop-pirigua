import { Package, Search } from "lucide-react"
import { useMemo, useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { EmptyState, ErrorState } from "@/components/shared/States"
import { ProdutoFormDialog } from "@/components/produtos/ProdutoFormDialog"
import { useFetch } from "@/hooks/use-fetch"
import { api } from "@/lib/api"
import { formatCurrency } from "@/lib/format"

async function loadProdutos() {
  const [produtos, categorias] = await Promise.all([api.produtos.listar(), api.categorias.listar()])
  return { produtos, categorias }
}

export function ProdutosPage() {
  const { data, loading, error, refetch } = useFetch(loadProdutos, [])
  const [busca, setBusca] = useState("")

  const produtosFiltrados = useMemo(() => {
    if (!data) return []
    const termo = busca.trim().toLowerCase()
    if (!termo) return data.produtos
    return data.produtos.filter(
      (p) => p.nome.toLowerCase().includes(termo) || p.categoria_nome.toLowerCase().includes(termo),
    )
  }, [data, busca])

  if (loading && !data) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="h-96" />
      </div>
    )
  }
  if (error) return <ErrorState message={error} onRetry={refetch} />
  if (!data) return null

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar produto ou categoria..."
            className="pl-9"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <ProdutoFormDialog categorias={data.categorias} onSaved={refetch} />
      </div>

      <Card>
        <CardContent className="p-0">
          {produtosFiltrados.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={Package}
                title="Nenhum produto encontrado"
                description="Ajuste a busca ou cadastre um novo produto."
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead className="text-right">Estoque</TableHead>
                  <TableHead className="text-right">Preço</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {produtosFiltrados.map((produto) => {
                  const baixo = produto.estoque_atual <= produto.estoque_minimo
                  return (
                    <TableRow key={produto.id}>
                      <TableCell className="font-medium text-foreground">{produto.nome}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{produto.categoria_nome}</Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <span className={baixo ? "font-medium text-primary" : "text-foreground"}>
                          {produto.estoque_atual}
                        </span>
                        <span className="text-muted-foreground"> un.</span>
                      </TableCell>
                      <TableCell className="text-right text-foreground">
                        {formatCurrency(produto.preco_venda)}
                      </TableCell>
                      <TableCell className="text-right">
                        <ProdutoFormDialog categorias={data.categorias} produto={produto} onSaved={refetch} />
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
