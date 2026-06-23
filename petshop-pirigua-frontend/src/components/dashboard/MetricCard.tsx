import { ArrowDown, ArrowUp, type LucideIcon } from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { cn } from "@/lib/utils"

interface MetricCardProps {
  label: string
  value: string
  icon: LucideIcon
  variation?: number | null
  variationLabel?: string
  tone?: "primary" | "secondary"
}

export function MetricCard({
  label,
  value,
  icon: Icon,
  variation,
  variationLabel = "vs. ontem",
  tone = "primary",
}: MetricCardProps) {
  const toneClasses = tone === "primary" ? "bg-primary/10 text-primary" : "bg-secondary/10 text-secondary"

  return (
    <Card>
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="flex flex-col gap-1.5">
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="text-2xl font-semibold text-foreground">{value}</p>
          {variation !== undefined && (
            <div className="flex items-center gap-1 text-xs">
              {variation === null ? (
                <span className="text-muted-foreground">sem dados de ontem</span>
              ) : (
                <>
                  <span
                    className={cn(
                      "flex items-center gap-0.5 font-medium",
                      variation >= 0 ? "text-secondary" : "text-primary",
                    )}
                  >
                    {variation >= 0 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />}
                    {Math.abs(variation)}%
                  </span>
                  <span className="text-muted-foreground">{variationLabel}</span>
                </>
              )}
            </div>
          )}
        </div>
        <div className={cn("flex size-10 shrink-0 items-center justify-center rounded-lg", toneClasses)}>
          <Icon className="size-5" />
        </div>
      </CardContent>
    </Card>
  )
}
