// Conexão SQLite. O arquivo estoque.sqlite é criado automaticamente na primeira execução.
const path = require('path');
const Database = require('better-sqlite3');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', '..', 'estoque.sqlite');
const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON'); // necessário para o ON DELETE CASCADE funcionar

db.exec(`
  CREATE TABLE IF NOT EXISTS fornecedores (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    nome_empresa      TEXT NOT NULL,
    cnpj              TEXT NOT NULL UNIQUE,
    endereco          TEXT NOT NULL,
    telefone          TEXT NOT NULL,
    email             TEXT NOT NULL,
    contato_principal TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS produtos (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    nome           TEXT NOT NULL,
    codigo_barras  TEXT UNIQUE,
    descricao      TEXT NOT NULL,
    quantidade     INTEGER NOT NULL DEFAULT 0,
    categoria      TEXT NOT NULL,
    data_validade  TEXT,
    imagem         TEXT,
    preco          REAL
  );

  CREATE TABLE IF NOT EXISTS produto_fornecedor (
    produto_id    INTEGER NOT NULL,
    fornecedor_id INTEGER NOT NULL,
    PRIMARY KEY (produto_id, fornecedor_id),
    FOREIGN KEY (produto_id)    REFERENCES produtos(id)     ON DELETE CASCADE,
    FOREIGN KEY (fornecedor_id) REFERENCES fornecedores(id) ON DELETE CASCADE
  );
`);

module.exports = db;
