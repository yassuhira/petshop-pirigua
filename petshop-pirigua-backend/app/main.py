from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .database import get_client
from .routers import categorias, produtos, relatorios, vendas


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    if not get_client().closed:
        await get_client().close()


app = FastAPI(title="PetShop Piriguá API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # trocar pelo domínio real do frontend em produção
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(categorias.router)
app.include_router(produtos.router)
app.include_router(vendas.router)
app.include_router(relatorios.router)


@app.get("/")
def health():
    return {"status": "ok"}
