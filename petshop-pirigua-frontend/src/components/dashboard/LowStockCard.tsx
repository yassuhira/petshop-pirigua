import { PackageSearch } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { EmptyState } from "@/components/shared/States"
import type { Produto } from "@/types"

export function LowStockCard({ produtos }: { produtos: Produto[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Estoque</CardTitle>
      </CardHeader>
      <CardContent>
        {produtos.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="Estoque saudável"
            description="Nenhum produto abaixo do mínimo configurado agora."
          />
        ) : (
          <ul className="flex flex-col gap-1">
            {produtos.map((produto) => (
              <li
                key={produto.id}
                className="flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 text-sm transition-colors hover:bg-hover"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-foreground">{produto.nome}</p>
                  <p className="text-xs text-muted-foreground">{produto.categoria_nome}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {produto.estoque_atual} / {produto.estoque_minimo} mín.
                  </span>
                  <Badge variant="warning">Atenção</Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
