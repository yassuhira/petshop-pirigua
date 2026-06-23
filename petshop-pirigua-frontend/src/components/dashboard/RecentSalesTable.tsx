import { ArrowUpDown, Receipt, Search } from "lucide-react"
import { useMemo, useState } from "react"

import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/shared/States"
import { formatCurrency, formatDate } from "@/lib/format"
import type { Venda } from "@/types"

type Ordenacao = "data" | "valor"

const PAGE_SIZE = 6

export function RecentSalesTable({ vendas }: { vendas: Venda[] }) {
  const [busca, setBusca] = useState("")
  const [ordenacao, setOrdenacao] = useState<Ordenacao>("data")
  const [pagina, setPagina] = useState(1)

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    let lista = vendas
    if (termo) {
      lista = vendas.filter((venda) =>
        venda.itens.some((item) => item.produto_nome.toLowerCase().includes(termo)),
      )
    }
    return [...lista].sort((a, b) =>
      ordenacao === "data"
        ? b.criado_em.localeCompare(a.criado_em)
        : b.total - a.total,
    )
  }, [vendas, busca, ordenacao])

  const totalPaginas = Math.max(1, Math.ceil(filtradas.length / PAGE_SIZE))
  const paginaAtual = Math.min(pagina, totalPaginas)
  const visiveis = filtradas.slice((paginaAtual - 1) * PAGE_SIZE, paginaAtual * PAGE_SIZE)

  function descreverItens(venda: Venda) {
    const [primeiro, ...resto] = venda.itens
    if (!primeiro) return "—"
    return resto.length > 0 ? `${primeiro.produto_nome} +${resto.length}` : primeiro.produto_nome
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <div className="relative w-full max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por produto..."
            className="pl-9"
            value={busca}
            onChange={(e) => {
              setBusca(e.target.value)
              setPagina(1)
            }}
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setOrdenacao((o) => (o === "data" ? "valor" : "data"))}
        >
          <ArrowUpDown className="size-3.5" />
          {ordenacao === "data" ? "Mais recentes" : "Maior valor"}
        </Button>
      </div>

      {visiveis.length === 0 ? (
        <EmptyState icon={Receipt} title="Nenhuma venda encontrada" description="Tente outro termo de busca." />
      ) : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Produto</TableHead>
              <TableHead>Data</TableHead>
              <TableHead className="text-right">Valor</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {visiveis.map((venda) => (
              <TableRow key={venda.id}>
                <TableCell className="font-medium text-foreground">{descreverItens(venda)}</TableCell>
                <TableCell className="text-muted-foreground">{formatDate(venda.criado_em)}</TableCell>
                <TableCell className="text-right font-medium text-foreground">
                  {formatCurrency(venda.total)}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {totalPaginas > 1 && (
        <div className="flex items-center justify-between pt-1 text-sm text-muted-foreground">
          <span>
            Página {paginaAtual} de {totalPaginas}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={paginaAtual <= 1}
              onClick={() => setPagina((p) => p - 1)}
            >
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={paginaAtual >= totalPaginas}
              onClick={() => setPagina((p) => p + 1)}
            >
              Próxima
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
