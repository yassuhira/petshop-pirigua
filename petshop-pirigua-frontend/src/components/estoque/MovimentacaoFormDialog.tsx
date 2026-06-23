import { Loader2, PackagePlus } from "lucide-react"
import { useState } from "react"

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
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ApiError, api } from "@/lib/api"
import type { MotivoMovimentacao, Produto, TipoMovimentacao } from "@/types"

const MOTIVOS_POR_TIPO: Record<TipoMovimentacao, { value: MotivoMovimentacao; label: string }[]> = {
  entrada: [
    { value: "compra", label: "Compra / reposição" },
    { value: "ajuste", label: "Ajuste de inventário" },
  ],
  saida: [
    { value: "perda", label: "Perda / avaria" },
    { value: "ajuste", label: "Ajuste de inventário" },
  ],
}

export function MovimentacaoFormDialog({ produto, onSaved }: { produto: Produto; onSaved: () => void }) {
  const [open, setOpen] = useState(false)
  const [tipo, setTipo] = useState<TipoMovimentacao>("entrada")
  const [motivo, setMotivo] = useState<MotivoMovimentacao>("compra")
  const [quantidade, setQuantidade] = useState("")
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)

  function handleTipoChange(novoTipo: TipoMovimentacao) {
    setTipo(novoTipo)
    setMotivo(MOTIVOS_POR_TIPO[novoTipo][0].value)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSalvando(true)
    setErro(null)
    try {
      await api.produtos.registrarMovimentacao(produto.id, {
        tipo,
        motivo,
        quantidade: Number(quantidade),
      })
      setOpen(false)
      setQuantidade("")
      onSaved()
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Não foi possível registrar a movimentação")
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <PackagePlus /> Movimentar
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Movimentar estoque</DialogTitle>
          <DialogDescription>{produto.nome} — estoque atual: {produto.estoque_atual} un.</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label>Tipo</Label>
            <Select value={tipo} onValueChange={(v) => handleTipoChange(v as TipoMovimentacao)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="entrada">Entrada</SelectItem>
                <SelectItem value="saida">Saída</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label>Motivo</Label>
            <Select value={motivo} onValueChange={(v) => setMotivo(v as MotivoMovimentacao)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MOTIVOS_POR_TIPO[tipo].map((m) => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="quantidade">Quantidade</Label>
            <Input
              id="quantidade"
              type="number"
              min="1"
              required
              value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)}
            />
          </div>

          {erro && <p className="text-sm text-primary">{erro}</p>}

          <Button type="submit" disabled={salvando} className="mt-1">
            {salvando && <Loader2 className="animate-spin" />}
            Confirmar movimentação
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
