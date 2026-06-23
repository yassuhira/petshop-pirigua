import { Loader2, Plus } from "lucide-react"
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
import type { Categoria, Produto } from "@/types"

interface ProdutoFormDialogProps {
  categorias: Categoria[]
  produto?: Produto
  onSaved: () => void
}

const CAMPOS_INICIAIS = {
  nome: "",
  categoria_id: "",
  preco_custo: "",
  preco_venda: "",
  estoque_atual: "",
  estoque_minimo: "",
}

export function ProdutoFormDialog({ categorias, produto, onSaved }: ProdutoFormDialogProps) {
  const isEdicao = Boolean(produto)
  const [open, setOpen] = useState(false)
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState<string | null>(null)
  const [campos, setCampos] = useState(() =>
    produto
      ? {
          nome: produto.nome,
          categoria_id: String(produto.categoria_id),
          preco_custo: String(produto.preco_custo),
          preco_venda: String(produto.preco_venda),
          estoque_atual: String(produto.estoque_atual),
          estoque_minimo: String(produto.estoque_minimo),
        }
      : CAMPOS_INICIAIS,
  )

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSalvando(true)
    setErro(null)
    try {
      const payload = {
        nome: campos.nome,
        categoria_id: Number(campos.categoria_id),
        preco_custo: Number(campos.preco_custo) || 0,
        preco_venda: Number(campos.preco_venda),
        estoque_atual: Number(campos.estoque_atual) || 0,
        estoque_minimo: Number(campos.estoque_minimo) || 0,
      }
      if (isEdicao && produto) {
        await api.produtos.atualizar(produto.id, payload)
      } else {
        await api.produtos.criar(payload)
      }
      setOpen(false)
      if (!isEdicao) setCampos(CAMPOS_INICIAIS)
      onSaved()
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Não foi possível salvar o produto")
    } finally {
      setSalvando(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isEdicao ? (
          <Button variant="outline" size="sm">
            Editar
          </Button>
        ) : (
          <Button>
            <Plus /> Novo produto
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isEdicao ? "Editar produto" : "Novo produto"}</DialogTitle>
          <DialogDescription>
            {isEdicao ? "Atualize os dados do produto." : "Cadastre um novo produto no estoque."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="nome">Nome</Label>
            <Input
              id="nome"
              required
              value={campos.nome}
              onChange={(e) => setCampos({ ...campos, nome: e.target.value })}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="categoria">Categoria</Label>
            <Select
              value={campos.categoria_id}
              onValueChange={(v) => setCampos({ ...campos, categoria_id: v })}
            >
              <SelectTrigger id="categoria">
                <SelectValue placeholder="Selecione" />
              </SelectTrigger>
              <SelectContent>
                {categorias.map((c) => (
                  <SelectItem key={c.id} value={String(c.id)}>
                    {c.nome}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="preco_custo">Preço de custo</Label>
              <Input
                id="preco_custo"
                type="number"
                step="0.01"
                min="0"
                value={campos.preco_custo}
                onChange={(e) => setCampos({ ...campos, preco_custo: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="preco_venda">Preço de venda</Label>
              <Input
                id="preco_venda"
                type="number"
                step="0.01"
                min="0"
                required
                value={campos.preco_venda}
                onChange={(e) => setCampos({ ...campos, preco_venda: e.target.value })}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="estoque_atual">
                Estoque {isEdicao && <span className="text-muted-foreground">(não editável aqui)</span>}
              </Label>
              <Input
                id="estoque_atual"
                type="number"
                min="0"
                disabled={isEdicao}
                value={campos.estoque_atual}
                onChange={(e) => setCampos({ ...campos, estoque_atual: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="estoque_minimo">Estoque mínimo</Label>
              <Input
                id="estoque_minimo"
                type="number"
                min="0"
                value={campos.estoque_minimo}
                onChange={(e) => setCampos({ ...campos, estoque_minimo: e.target.value })}
              />
            </div>
          </div>

          {isEdicao && (
            <p className="text-xs text-muted-foreground">
              Pra ajustar a quantidade em estoque, use a tela de Estoque (entrada, perda ou ajuste).
            </p>
          )}

          {erro && <p className="text-sm text-primary">{erro}</p>}

          <Button type="submit" disabled={salvando} className="mt-1">
            {salvando && <Loader2 className="animate-spin" />}
            {isEdicao ? "Salvar alterações" : "Cadastrar produto"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
