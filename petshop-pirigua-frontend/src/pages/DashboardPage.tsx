import { AlertTriangle, DollarSign, Package, ShoppingBag } from "lucide-react"
import { useMemo } from "react"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/shared/States"
import { MetricCard } from "@/components/dashboard/MetricCard"
import { LowStockCard } from "@/components/dashboard/LowStockCard"
import { RecentSalesTable } from "@/components/dashboard/RecentSalesTable"
import { RevenueAreaChart, SalesLineChart, TopProductsBarChart } from "@/components/dashboard/Charts"
import { useFetch } from "@/hooks/use-fetch"
import { api } from "@/lib/api"
import { buildSerieDiaria, buildTopProdutos, variacaoPercentual } from "@/lib/aggregate"
import { formatCurrency, isToday, isYesterday } from "@/lib/format"

async function loadDashboard() {
  const [produtos, vendas] = await Promise.all([api.produtos.listar(), api.vendas.listar(200)])
  return { produtos, vendas }
}

function DashboardSkeleton() {
  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-28" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Skeleton className="h-72" />
        <Skeleton className="h-72" />
      </div>
    </div>
  )
}

export function DashboardPage() {
  const { data, loading, error, refetch } = useFetch(loadDashboard, [])

  const stats = useMemo(() => {
    if (!data) return null
    const { produtos, vendas } = data

    const vendasHoje = vendas.filter((v) => isToday(v.criado_em))
    const vendasOntem = vendas.filter((v) => isYesterday(v.criado_em))
    const faturamentoHoje = vendasHoje.reduce((soma, v) => soma + v.total, 0)
    const faturamentoOntem = vendasOntem.reduce((soma, v) => soma + v.total, 0)
    const produtosBaixoEstoque = produtos.filter((p) => p.estoque_atual <= p.estoque_minimo)

    return {
      vendasHoje: vendasHoje.length,
      crescimentoVendas: variacaoPercentual(vendasHoje.length, vendasOntem.length),
      faturamentoHoje,
      crescimentoFaturamento: variacaoPercentual(faturamentoHoje, faturamentoOntem),
      totalProdutos: produtos.length,
      produtosBaixoEstoque,
      serieDiaria: buildSerieDiaria(vendas, 14),
      topProdutos: buildTopProdutos(vendas, 5),
      vendas,
    }
  }, [data])

  if (loading && !data) return <DashboardSkeleton />
  if (error) return <ErrorState message={error} onRetry={refetch} />
  if (!stats) return null

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="Vendas hoje"
          value={String(stats.vendasHoje)}
          icon={ShoppingBag}
          variation={stats.crescimentoVendas}
          tone="primary"
        />
        <MetricCard
          label="Faturamento hoje"
          value={formatCurrency(stats.faturamentoHoje)}
          icon={DollarSign}
          variation={stats.crescimentoFaturamento}
          tone="secondary"
        />
        <MetricCard label="Produtos cadastrados" value={String(stats.totalProdutos)} icon={Package} tone="secondary" />
        <MetricCard
          label="Estoque baixo"
          value={String(stats.produtosBaixoEstoque.length)}
          icon={AlertTriangle}
          tone="primary"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <LowStockCard produtos={stats.produtosBaixoEstoque} />
        <Card>
          <CardHeader>
            <CardTitle>Vendas recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <RecentSalesTable vendas={stats.vendas} />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <SalesLineChart data={stats.serieDiaria} />
        <RevenueAreaChart data={stats.serieDiaria} />
      </div>

      <TopProductsBarChart data={stats.topProdutos} />
    </div>
  )
}
