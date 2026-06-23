import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/shared/States"
import { RecentSalesTable } from "@/components/dashboard/RecentSalesTable"
import { NovaVendaDialog } from "@/components/vendas/NovaVendaDialog"
import { useFetch } from "@/hooks/use-fetch"
import { api } from "@/lib/api"

async function loadVendas() {
  const [vendas, produtos] = await Promise.all([api.vendas.listar(200), api.produtos.listar()])
  return { vendas, produtos }
}

export function VendasPage() {
  const { data, loading, error, refetch } = useFetch(loadVendas, [])

  if (loading && !data) {
    return (
      <div className="flex flex-col gap-4">
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-96" />
      </div>
    )
  }
  if (error) return <ErrorState message={error} onRetry={refetch} />
  if (!data) return null

  return (
    <div className="flex flex-col gap-4">
      <div className="flex justify-end">
        <NovaVendaDialog produtos={data.produtos} onSaved={refetch} />
      </div>
      <Card>
        <CardContent className="p-5">
          <RecentSalesTable vendas={data.vendas} />
        </CardContent>
      </Card>
    </div>
  )
}
