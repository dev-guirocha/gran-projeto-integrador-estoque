// Conexão SQLite. O arquivo estoque.sqlite é criado automaticamente na primeira execução.
//
// Usa o sql.js (SQLite compilado para WebAssembly) em vez de um driver nativo: assim a API
// roda tanto no Node local quanto no StackBlitz (WebContainers), que não carrega módulos
// nativos em C++. O sql.js mantém o banco em memória; depois de cada escrita o conteúdo é
// gravado no arquivo, então os dados continuam lá quando a API reinicia.
//
// O objeto exportado imita a API síncrona usada nos controllers:
//   db.prepare(sql).get(...)  .all(...)  .run(...) -> { changes, lastInsertRowid }
//   db.exec(sql)   db.transaction(fn)
// Antes de usar, aguarde `await db.pronto` (o server.js e o seed.js já fazem isso).
const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', '..', 'estoque.sqlite');

const SCHEMA = `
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
`;

let sqlite = null; // instância do sql.js, criada em iniciar()
let emTransacao = false;

// O export() do sql.js reabre o banco e zera os PRAGMAs; por isso o foreign_keys
// (necessário para o ON DELETE CASCADE) é religado depois de cada gravação.
function ligarChavesEstrangeiras() {
  sqlite.run('PRAGMA foreign_keys = ON');
}

function salvar() {
  if (emTransacao) return; // a transação salva uma vez só, no final
  fs.writeFileSync(DB_PATH, Buffer.from(sqlite.export()));
  ligarChavesEstrangeiras();
}

// better-sqlite3 aceita { nome: 'x' } para @nome; o sql.js exige a chave com o prefixo.
function parametros(args) {
  if (args.length === 1 && args[0] !== null && typeof args[0] === 'object' && !Array.isArray(args[0])) {
    const obj = {};
    for (const [k, v] of Object.entries(args[0])) obj[`@${k}`] = v === undefined ? null : v;
    return obj;
  }
  return args.map((v) => (v === undefined ? null : v));
}

function executar(sql, args, fn) {
  if (!sqlite) throw new Error('Banco ainda não iniciado: aguarde db.pronto.');
  const stmt = sqlite.prepare(sql);
  try {
    stmt.bind(parametros(args));
    return fn(stmt);
  } finally {
    stmt.free();
  }
}

const db = {
  prepare(sql) {
    return {
      get: (...args) => executar(sql, args, (s) => (s.step() ? s.getAsObject() : undefined)),
      all: (...args) =>
        executar(sql, args, (s) => {
          const linhas = [];
          while (s.step()) linhas.push(s.getAsObject());
          return linhas;
        }),
      run: (...args) => {
        executar(sql, args, (s) => s.step());
        const changes = sqlite.getRowsModified();
        const lastInsertRowid = sqlite.exec('SELECT last_insert_rowid()')[0].values[0][0];
        salvar();
        return { changes, lastInsertRowid };
      },
    };
  },

  exec(sql) {
    sqlite.exec(sql);
    salvar();
  },

  transaction(fn) {
    return (...args) => {
      sqlite.run('BEGIN');
      emTransacao = true;
      try {
        const resultado = fn(...args);
        sqlite.run('COMMIT');
        return resultado;
      } catch (err) {
        sqlite.run('ROLLBACK');
        throw err;
      } finally {
        emTransacao = false;
        salvar();
      }
    };
  },
};

async function iniciar() {
  const SQL = await initSqlJs();
  sqlite = fs.existsSync(DB_PATH) ? new SQL.Database(fs.readFileSync(DB_PATH)) : new SQL.Database();
  ligarChavesEstrangeiras();
  sqlite.exec(SCHEMA);
  salvar();
  return db;
}

db.pronto = iniciar();

module.exports = db;
