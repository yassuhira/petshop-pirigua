import os
from functools import lru_cache
from typing import Any

import libsql_client
from dotenv import load_dotenv

load_dotenv()


@lru_cache
def get_client() -> libsql_client.Client:
    """Cliente Turso reaproveitado entre requisições (conexão HTTP, sem custo
    de abrir/fechar a cada chamada)."""
    return libsql_client.create_client(
        url=os.environ["TURSO_DATABASE_URL"],
        auth_token=os.environ["TURSO_AUTH_TOKEN"],
    )


async def get_db():
    """Dependency do FastAPI: `db = Depends(get_db)`."""
    yield get_client()


def rows_to_dicts(result: libsql_client.ResultSet) -> list[dict[str, Any]]:
    return [row.asdict() for row in result.rows]
