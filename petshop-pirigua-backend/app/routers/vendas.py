from fastapi import APIRouter, Depends, HTTPException

from ..database import get_db, rows_to_dicts
from ..models import VendaCreate, VendaOut

router = APIRouter(prefix="/vendas", tags=["vendas"])


@router.post("", response_model=VendaOut, status_code=201)
async def criar_venda(venda: VendaCreate, db=Depends(get_db)):
    if not venda.itens:
        raise HTTPException(400, "A venda precisa ter pelo menos um item")

    produto_ids = [item.produto_id for item in venda.itens]
    placeholders = ", ".join("?" for _ in produto_ids)
    result = await db.execute(
        f"SELECT id, nome, preco_venda, estoque_atual FROM produtos "
        f"WHERE id IN ({placeholders})",
        produto_ids,
    )
    produtos = {row["id"]: row.asdict() for row in result.rows}

    total = 0.0
    for item in venda.itens:
        produto = produtos.get(item.produto_id)
        if not produto:
            raise HTTPException(404, f"Produto {item.produto_id} não encontrado")
        if produto["estoque_atual"] < item.quantidade:
            raise HTTPException(400, f"Estoque insuficiente para {produto['nome']}")
        total += produto["preco_venda"] * item.quantidade

    # A venda é criada à parte pra termos o id real (last_insert_rowid),
    # já que dentro de um único batch não dá pra referenciar com segurança
    # o id gerado por um insert anterior quando há múltiplos itens.
    venda_result = await db.execute("INSERT INTO vendas (total) VALUES (?)", [total])
    venda_id = venda_result.last_insert_rowid

    statements = []
    for item in venda.itens:
        produto = produtos[item.produto_id]
        statements.append(
            (
                "INSERT INTO itens_venda (venda_id, produto_id, quantidade, preco_unitario) "
                "VALUES (?, ?, ?, ?)",
                [venda_id, item.produto_id, item.quantidade, produto["preco_venda"]],
            )
        )
        statements.append(
            (
                "INSERT INTO movimentacoes (produto_id, tipo, quantidade, motivo) "
                "VALUES (?, 'saida', ?, 'venda')",
                [item.produto_id, item.quantidade],
            )
        )
        statements.append(
            (
                "UPDATE produtos SET estoque_atual = estoque_atual - ? WHERE id = ?",
                [item.quantidade, item.produto_id],
            )
        )

    await db.batch(statements)  # itens + movimentações + baixa de estoque, atômico

    return await obter_venda(venda_id, db)


@router.get("/{venda_id}", response_model=VendaOut)
async def obter_venda(venda_id: int, db=Depends(get_db)):
    venda_result = await db.execute(
        "SELECT id, total, criado_em FROM vendas WHERE id = ?", [venda_id]
    )
    vendas = rows_to_dicts(venda_result)
    if not vendas:
        raise HTTPException(404, "Venda não encontrada")

    itens_result = await db.execute(
        """SELECT iv.produto_id, p.nome AS produto_nome, iv.quantidade, iv.preco_unitario
           FROM itens_venda iv
           JOIN produtos p ON p.id = iv.produto_id
           WHERE iv.venda_id = ?""",
        [venda_id],
    )

    venda = vendas[0]
    venda["itens"] = rows_to_dicts(itens_result)
    return venda


@router.get("", response_model=list[VendaOut])
async def listar_vendas(limite: int = 50, db=Depends(get_db)):
    result = await db.execute("SELECT id FROM vendas ORDER BY id DESC LIMIT ?", [limite])
    return [await obter_venda(row["id"], db) for row in result.rows]
