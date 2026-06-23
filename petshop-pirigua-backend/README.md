# PetShop Piriguá — API

Backend em FastAPI + Turso (libSQL) pro sistema de estoque e vendas.

## Setup local

```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### Banco de dados

1. Criar o banco no Turso (precisa do [Turso CLI](https://docs.turso.tech/cli/installation)):

```bash
turso db create petshop-pirigua
turso db shell petshop-pirigua < schema.sql
```

2. Pegar URL e token:

```bash
turso db show petshop-pirigua --url
turso db tokens create petshop-pirigua
```

3. Copiar `.env.example` pra `.env` e preencher `TURSO_DATABASE_URL` e `TURSO_AUTH_TOKEN`.

### Rodar

```bash
uvicorn app.main:app --reload
```

A API sobe em `http://localhost:8000`. Documentação automática em `/docs`.

## Rotas

| Método | Rota                          | O que faz                                  |
|--------|-------------------------------|---------------------------------------------|
| GET    | `/categorias`                 | Lista categorias                            |
| GET    | `/produtos`                   | Lista produtos (`?estoque_baixo=true` filtra) |
| GET    | `/produtos/{id}`              | Detalhe de um produto                       |
| POST   | `/produtos`                   | Cadastra produto                            |
| PUT    | `/produtos/{id}`               | Atualiza produto (campos parciais)          |
| POST   | `/produtos/{id}/movimentacoes` | Entrada, perda ou ajuste manual de estoque  |
| POST   | `/vendas`                     | Registra venda (baixa estoque automaticamente) |
| GET    | `/vendas`                     | Lista vendas recentes                       |
| GET    | `/vendas/{id}`                | Detalhe de uma venda                        |
| GET    | `/relatorios/projecao`        | Consumo médio e dias até esgotar por produto (`?dias=30`) |

## Deploy

Como é um processo persistente (não serverless), Vercel Functions não serve aqui.
Render ou Railway funcionam direto com este repositório:

- **Start command**: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
- Variáveis de ambiente: `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`
