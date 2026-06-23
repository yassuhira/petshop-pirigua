-- PetShop Piriguá — schema do banco (Turso / libSQL, dialeto SQLite)

CREATE TABLE categorias (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL UNIQUE
);

CREATE TABLE produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    categoria_id INTEGER NOT NULL REFERENCES categorias(id),
    preco_custo REAL NOT NULL DEFAULT 0,
    preco_venda REAL NOT NULL,
    estoque_atual INTEGER NOT NULL DEFAULT 0,
    estoque_minimo INTEGER NOT NULL DEFAULT 0,
    criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_produtos_categoria ON produtos(categoria_id);

-- Toda entrada ou saída de estoque passa por aqui (compra, venda, perda, ajuste).
-- A venda também gera linhas aqui (tipo = 'saida'), então o histórico de
-- estoque fica completo sem precisar cruzar com a tabela de vendas.
CREATE TABLE movimentacoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    produto_id INTEGER NOT NULL REFERENCES produtos(id),
    tipo TEXT NOT NULL CHECK (tipo IN ('entrada', 'saida')),
    quantidade INTEGER NOT NULL CHECK (quantidade > 0),
    motivo TEXT NOT NULL DEFAULT 'ajuste' CHECK (motivo IN ('compra', 'venda', 'perda', 'ajuste')),
    criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_movimentacoes_produto ON movimentacoes(produto_id);
CREATE INDEX idx_movimentacoes_data ON movimentacoes(criado_em);

CREATE TABLE vendas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    total REAL NOT NULL DEFAULT 0,
    criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE itens_venda (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venda_id INTEGER NOT NULL REFERENCES vendas(id),
    produto_id INTEGER NOT NULL REFERENCES produtos(id),
    quantidade INTEGER NOT NULL CHECK (quantidade > 0),
    preco_unitario REAL NOT NULL
);

CREATE INDEX idx_itens_venda_venda ON itens_venda(venda_id);
CREATE INDEX idx_itens_venda_produto ON itens_venda(produto_id);

-- Dados iniciais (opcional, útil pra testar a API antes de ter dados reais)
INSERT INTO categorias (nome) VALUES
    ('Alimentação'), ('Higiene'), ('Brinquedos'), ('Saúde'), ('Acessórios');
