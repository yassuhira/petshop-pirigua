from fastapi import APIRouter, Depends, HTTPException

from ..database import get_db, rows_to_dicts
from ..models import (
    MovimentacaoCreate,
    MovimentacaoOut,
    ProdutoCreate,
    ProdutoOut,
    ProdutoUpdate,
)

router = APIRouter(prefix="/produtos", tags=["produtos"])

SELECT_PRODUTO = """
    SELECT p.id, p.nome, p.categoria_id, c.nome AS categoria_nome,
           p.preco_custo, p.preco_venda, p.estoque_atual, p.estoque_minimo
    FROM produtos p
    JOIN categorias c ON c.id = p.categoria_id
"""


@router.get("", response_model=list[ProdutoOut])
async def listar_produtos(estoque_baixo: bool = False, db=Depends(get_db)):
    sql = SELECT_PRODUTO
    if estoque_baixo:
        sql += " WHERE p.estoque_atual <= p.estoque_minimo"
    sql += " ORDER BY p.nome"
    result = await db.execute(sql)
    return rows_to_dicts(result)


@router.get("/{produto_id}", response_model=ProdutoOut)
async def obter_produto(produto_id: int, db=Depends(get_db)):
    result = await db.execute(SELECT_PRODUTO + " WHERE p.id = ?", [produto_id])
    rows = rows_to_dicts(result)
    if not rows:
        raise HTTPException(404, "Produto não encontrado")
    return rows[0]


@router.post("", response_model=ProdutoOut, status_code=201)
async def criar_produto(produto: ProdutoCreate, db=Depends(get_db)):
    result = await db.execute(
        """INSERT INTO produtos
           (nome, categoria_id, preco_custo, preco_venda, estoque_atual, estoque_minimo)
           VALUES (?, ?, ?, ?, ?, ?)""",
        [
            produto.nome,
            produto.categoria_id,
            produto.preco_custo,
            produto.preco_venda,
            produto.estoque_atual,
            produto.estoque_minimo,
        ],
    )
    return await obter_produto(result.last_insert_rowid, db)


@router.put("/{produto_id}", response_model=ProdutoOut)
async def atualizar_produto(produto_id: int, produto: ProdutoUpdate, db=Depends(get_db)):
    campos = produto.model_dump(exclude_unset=True)
    if not campos:
        return await obter_produto(produto_id, db)
    set_clause = ", ".join(f"{campo} = ?" for campo in campos)
    await db.execute(
        f"UPDATE produtos SET {set_clause} WHERE id = ?",
        [*campos.values(), produto_id],
    )
    return await obter_produto(produto_id, db)


@router.post(
    "/{produto_id}/movimentacoes", response_model=MovimentacaoOut, status_code=201
)
async def registrar_movimentacao(
    produto_id: int, mov: MovimentacaoCreate, db=Depends(get_db)
):
    """Entrada, perda ou ajuste manual de estoque. Vendas não passam por aqui
    — elas têm a rota própria em /vendas, que já cuida da baixa."""
    produto = await obter_produto(produto_id, db)  # 404 se não existir

    delta = mov.quantidade if mov.tipo == "entrada" else -mov.quantidade
    novo_estoque = produto["estoque_atual"] + delta
    if novo_estoque < 0:
        raise HTTPException(400, "Estoque insuficiente para essa saída")

    await db.batch(
        [
            (
                "INSERT INTO movimentacoes (produto_id, tipo, quantidade, motivo) "
                "VALUES (?, ?, ?, ?)",
                [produto_id, mov.tipo, mov.quantidade, mov.motivo],
            ),
            (
                "UPDATE produtos SET estoque_atual = ? WHERE id = ?",
                [novo_estoque, produto_id],
            ),
        ]
    )

    result = await db.execute(
        "SELECT id, produto_id, tipo, quantidade, motivo, criado_em FROM movimentacoes "
        "WHERE produto_id = ? ORDER BY id DESC LIMIT 1",
        [produto_id],
    )
    return rows_to_dicts(result)[0]
