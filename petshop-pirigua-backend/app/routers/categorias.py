from fastapi import APIRouter, Depends

from ..database import get_db, rows_to_dicts
from ..models import CategoriaOut

router = APIRouter(prefix="/categorias", tags=["categorias"])


@router.get("", response_model=list[CategoriaOut])
async def listar_categorias(db=Depends(get_db)):
    result = await db.execute("SELECT id, nome FROM categorias ORDER BY nome")
    return rows_to_dicts(result)
