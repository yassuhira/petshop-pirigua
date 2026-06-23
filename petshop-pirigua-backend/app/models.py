from typing import Literal, Optional

from pydantic import BaseModel, Field


class CategoriaOut(BaseModel):
    id: int
    nome: str


class ProdutoCreate(BaseModel):
    nome: str
    categoria_id: int
    preco_custo: float = 0
    preco_venda: float
    estoque_atual: int = 0
    estoque_minimo: int = 0


class ProdutoUpdate(BaseModel):
    nome: Optional[str] = None
    categoria_id: Optional[int] = None
    preco_custo: Optional[float] = None
    preco_venda: Optional[float] = None
    estoque_minimo: Optional[int] = None


class ProdutoOut(BaseModel):
    id: int
    nome: str
    categoria_id: int
    categoria_nome: str
    preco_custo: float
    preco_venda: float
    estoque_atual: int
    estoque_minimo: int


class MovimentacaoCreate(BaseModel):
    tipo: Literal["entrada", "saida"]
    quantidade: int = Field(gt=0)
    motivo: Literal["compra", "venda", "perda", "ajuste"] = "ajuste"


class MovimentacaoOut(BaseModel):
    id: int
    produto_id: int
    tipo: str
    quantidade: int
    motivo: str
    criado_em: str


class ItemVendaCreate(BaseModel):
    produto_id: int
    quantidade: int = Field(gt=0)


class VendaCreate(BaseModel):
    itens: list[ItemVendaCreate]


class ItemVendaOut(BaseModel):
    produto_id: int
    produto_nome: str
    quantidade: int
    preco_unitario: float


class VendaOut(BaseModel):
    id: int
    total: float
    criado_em: str
    itens: list[ItemVendaOut]


class ProjecaoOut(BaseModel):
    produto_id: int
    produto_nome: str
    estoque_atual: int
    consumo_medio_dia: float
    dias_restantes: Optional[float]
