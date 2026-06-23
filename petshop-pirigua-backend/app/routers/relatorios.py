from fastapi import APIRouter, Depends, Query

from ..database import get_db, rows_to_dicts
from ..models import ProjecaoOut

router = APIRouter(prefix="/relatorios", tags=["relatorios"])


@router.get("/projecao", response_model=list[ProjecaoOut])
async def projecao_reposicao(dias: int = Query(30, gt=0), db=Depends(get_db)):
    """Consumo médio diário de cada produto nos últimos `dias` dias, e
    estimativa de em quantos dias o estoque atual se esgota."""
    result = await db.execute(
        """
        SELECT
            p.id AS produto_id,
            p.nome AS produto_nome,
            p.estoque_atual,
            COALESCE(SUM(m.quantidade), 0) * 1.0 / ? AS consumo_medio_dia
        FROM produtos p
        LEFT JOIN movimentacoes m
            ON m.produto_id = p.id
            AND m.tipo = 'saida'
            AND m.criado_em >= datetime('now', ?)
        GROUP BY p.id
        ORDER BY p.nome
        """,
        [dias, f"-{dias} days"],
    )

    projecoes = rows_to_dicts(result)
    for produto in projecoes:
        consumo = produto["consumo_medio_dia"]
        produto["dias_restantes"] = (
            produto["estoque_atual"] / consumo if consumo > 0 else None
        )
    return projecoes
