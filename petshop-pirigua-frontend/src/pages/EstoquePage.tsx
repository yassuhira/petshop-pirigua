import { Warehouse } from "lucide-react"
import { useState } from "react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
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
import { MovimentacaoFormDialog } from "@/components/estoque/MovimentacaoFormDialog"
import { useFetch } from "@/hooks/use-fetch"
import { api } from "@/lib/api"

type Filtro = "todos" | "baixo"

export function EstoquePage() {
  const { data: produtos, loading, error, refetch } = useFetch(() => api.produtos.listar(), [])
  const [filtro, setFiltro] = useState<Filtro>("todos")

  if (loading && !produtos) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="h-96" />
      </div>
    )
  }
  if (error) return <ErrorState message={error} onRetry={refetch} />
  if (!produtos) return null

  const visiveis = filtro === "baixo" ? produtos.filter((p) => p.estoque_atual <= p.estoque_minimo) : produtos

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <button
          onClick={() => setFiltro("todos")}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
            filtro === "todos" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-hover"
          }`}
        >
          Todos
        </button>
        <button
          onClick={() => setFiltro("baixo")}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
            filtro === "baixo" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-hover"
          }`}
        >
          Estoque baixo
        </button>
      </div>

      <Card>
        <CardContent className="p-0">
          {visiveis.length === 0 ? (
            <div className="p-8">
              <EmptyState
                icon={Warehouse}
                title="Nada por aqui"
                description="Nenhum produto nesse filtro no momento."
              />
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead className="text-right">Estoque atual</TableHead>
                  <TableHead className="text-right">Mínimo</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visiveis.map((produto) => {
                  const baixo = produto.estoque_atual <= produto.estoque_minimo
                  return (
                    <TableRow key={produto.id}>
                      <TableCell className="font-medium text-foreground">{produto.nome}</TableCell>
                      <TableCell className="text-muted-foreground">{produto.categoria_nome}</TableCell>
                      <TableCell className="text-right text-foreground">{produto.estoque_atual} un.</TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {produto.estoque_minimo} un.
                      </TableCell>
                      <TableCell>
                        <Badge variant={baixo ? "warning" : "success"}>
                          {baixo ? "Atenção" : "Saudável"}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <MovimentacaoFormDialog produto={produto} onSaved={refetch} />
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
