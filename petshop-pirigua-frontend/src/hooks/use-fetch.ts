import { useCallback, useEffect, useState } from "react"

import { ApiError } from "@/lib/api"

interface UseFetchResult<T> {
  data: T | undefined
  loading: boolean
  error: string | null
  refetch: () => void
}

export function useFetch<T>(fn: () => Promise<T>, deps: unknown[] = []): UseFetchResult<T> {
  const [data, setData] = useState<T>()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  const load = useCallback(() => {
    setLoading(true)
    setError(null)
    fn()
      .then(setData)
      .catch((err) => {
        setError(err instanceof ApiError ? err.message : "Erro inesperado")
      })
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick])

  useEffect(() => {
    load()
  }, [load])

  return { data, loading, error, refetch: () => setTick((t) => t + 1) }
}
