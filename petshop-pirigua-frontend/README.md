# Pet Piriguá — Frontend

Dashboard de gestão (estoque e vendas) do Pet Piriguá. React + TypeScript +
Tailwind CSS v4 + componentes no padrão shadcn/ui (Radix UI) + Recharts.

Consome a API em [`petshop-pirigua-backend`](../petshop-pirigua-backend).

## Setup

```bash
npm install
cp .env.example .env   # ajuste VITE_API_URL se o backend não estiver em localhost:8000
npm run dev
```

Abre em `http://localhost:5173`.

## Stack

- **Vite + React 19 + TypeScript**
- **Tailwind CSS v4** — tokens de tema (claro/escuro) em `src/index.css`, via CSS variables
- **Radix UI** — primitivas sem estilo, componentes em `src/components/ui` no padrão shadcn/ui
- **React Router** — rotas em `src/App.tsx`
- **Recharts** — gráficos do dashboard

## Estrutura

```
src/
  components/
    ui/          componentes base (Button, Card, Dialog, Table, Select...)
    layout/       Sidebar, Navbar, AppShell
    dashboard/    cards de métrica, gráficos, tabela de vendas recentes
    produtos/      formulário de produto
    estoque/      formulário de movimentação de estoque
    vendas/       carrinho de nova venda
  hooks/
    use-theme.tsx  tema claro/escuro (persiste no localStorage)
    use-fetch.ts    fetch genérico com loading/erro
  lib/
    api.ts          cliente HTTP do backend
    aggregate.ts     agregação de vendas pros gráficos (não vem pronto da API)
    format.ts        formatação de moeda/data
  pages/            uma página por rota
```

## Identidade visual

Tokens de cor em `src/index.css`, exatamente como definido no brief:

| Token | Claro | Escuro |
|---|---|---|
| `--background` | `#F8F9FA` | `#121212` |
| `--surface` | `#FFFFFF` | `#1A1A1A` |
| `--primary` (laranja) | `#F26A21` | `#F26A21` |
| `--secondary` (verde) | `#6AA84F` | `#6AA84F` |

Status de estoque usa verde (saudável) e laranja (atenção) — sem vermelho,
como pedido no brief.

## O que é calculado no frontend

A API não tem endpoints agregados de série temporal, então o dashboard busca
`/vendas` (últimas 200) e `/produtos`, e calcula no cliente (`lib/aggregate.ts`):
vendas/faturamento por dia (últimos 14 dias), produtos mais vendidos, e
variação % vs. o dia anterior. Pra um volume de dados maior no futuro, faz
mais sentido mover essa agregação pro backend.

## Escopo

Cobre só os módulos com backend pronto: Dashboard, Produtos, Estoque, Vendas
e Relatórios (projeção de reposição). O brief original pedia também Clientes,
Agendamentos e Veterinário — esses ficaram de fora porque não existe API
pra eles ainda.

## Deploy

Build estático, então roda em qualquer host de site estático (Vercel, Netlify,
Cloudflare Pages):

```bash
npm run build   # gera dist/
```

Configura a variável de ambiente `VITE_API_URL` no host apontando pra URL do
backend em produção (Render/Railway).
