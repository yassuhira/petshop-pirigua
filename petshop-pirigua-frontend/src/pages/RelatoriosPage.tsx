import { TrendingDown } from "lucide-react"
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
import { useFetch } from "@/hooks/use-fetch"
import { api } from "@/lib/api"

const JANELAS = [
  { dias: 7, label: "7 dias" },
  { dias: 30, label: "30 dias" },
  { dias: 60, label: "60 dias" },
]

function statusDias(dias: number | null): { label: string; variant: "success" | "warning" } {
  if (dias === null) return { label: "Sem consumo recente", variant: "success" }
  if (dias <= 7) return { label: `Repor em ${Math.round(dias)}d`, variant: "warning" }
  if (dias <= 15) return { label: `${Math.round(dias)}d restantes`, variant: "warning" }
  return { label: `${Math.round(dias)}d restantes`, variant: "success" }
}

export function RelatoriosPage() {
  const [janela, setJanela] = useState(30)
  const { data: projecao, loading, error, refetch } = useFetch(
    () => api.relatorios.projecao(janela),
    [janela],
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        {JANELAS.map(({ dias, label }) => (
          <button
            key={dias}
            onClick={() => setJanela(dias)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              janela === dias ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-hover"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading && !projecao ? (
        <Skeleton className="h-96" />
      ) : error ? (
        <ErrorState message={error} onRetry={refetch} />
      ) : !projecao || projecao.length === 0 ? (
        <Card>
          <CardContent className="p-8">
            <EmptyState
              icon={TrendingDown}
              title="Sem dados suficientes"
              description="Ainda não há produtos cadastrados pra calcular a projeção."
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Produto</TableHead>
                  <TableHead className="text-right">Estoque atual</TableHead>
                  <TableHead className="text-right">Consumo médio/dia</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {projecao.map((item) => {
                  const status = statusDias(item.dias_restantes)
                  return (
                    <TableRow key={item.produto_id}>
                      <TableCell className="font-medium text-foreground">{item.produto_nome}</TableCell>
                      <TableCell className="text-right text-foreground">{item.estoque_atual} un.</TableCell>
                      <TableCell className="text-right text-muted-foreground">
                        {item.consumo_medio_dia.toFixed(2)} un.
                      </TableCell>
                      <TableCell>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
