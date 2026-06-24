from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from .database import get_client
from .routers import categorias, produtos, relatorios, vendas


FRONTEND_DIST = Path(__file__).resolve().parents[2] / "petshop-pirigua-frontend" / "dist"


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


@app.get("/health")
def health():
    return {"status": "ok"}


if (FRONTEND_DIST / "assets").exists():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")


@app.get("/{full_path:path}", include_in_schema=False)
def serve_frontend(full_path: str):
    if not FRONTEND_DIST.exists():
        raise HTTPException(status_code=404, detail="Frontend build not found")

    requested_file = FRONTEND_DIST / full_path
    if requested_file.is_file():
        return FileResponse(requested_file)

    return FileResponse(FRONTEND_DIST / "index.html")
