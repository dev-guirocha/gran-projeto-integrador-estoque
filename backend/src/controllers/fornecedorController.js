const db = require('../db/database');
const { validarFornecedor } = require('./validacao');

const MSG_DUPLICADO = 'Fornecedor com esse CNPJ já está cadastrado!';
const MSG_NAO_ENCONTRADO = 'Fornecedor não encontrado!';

const campos = (b) => ({
  nome_empresa: String(b.nome_empresa).trim(),
  cnpj: String(b.cnpj).trim(),
  endereco: String(b.endereco).trim(),
  telefone: String(b.telefone).trim(),
  email: String(b.email).trim(),
  contato_principal: String(b.contato_principal).trim(),
});

const buscar = (id) => db.prepare('SELECT * FROM fornecedores WHERE id = ?').get(id);
const cnpjEmUso = (cnpj, ignorarId = 0) =>
  db.prepare('SELECT id FROM fornecedores WHERE cnpj = ? AND id <> ?').get(cnpj, ignorarId);

exports.listar = (req, res) => {
  res.json(db.prepare('SELECT * FROM fornecedores ORDER BY nome_empresa').all());
};

exports.obter = (req, res) => {
  const f = buscar(req.params.id);
  if (!f) return res.status(404).json({ erro: MSG_NAO_ENCONTRADO });
  res.json(f);
};

exports.criar = (req, res) => {
  const body = req.body || {};
  const erros = validarFornecedor(body);
  if (Object.keys(erros).length) return res.status(400).json({ erro: 'Dados inválidos.', erros });

  const dados = campos(body);
  if (cnpjEmUso(dados.cnpj)) return res.status(409).json({ erro: MSG_DUPLICADO });

  const info = db
    .prepare(
      `INSERT INTO fornecedores (nome_empresa, cnpj, endereco, telefone, email, contato_principal)
       VALUES (@nome_empresa, @cnpj, @endereco, @telefone, @email, @contato_principal)`
    )
    .run(dados);
  res.status(201).json({ mensagem: 'Fornecedor cadastrado com sucesso!', fornecedor: buscar(info.lastInsertRowid) });
};

exports.atualizar = (req, res) => {
  const id = Number(req.params.id);
  if (!buscar(id)) return res.status(404).json({ erro: MSG_NAO_ENCONTRADO });

  const body = req.body || {};
  const erros = validarFornecedor(body);
  if (Object.keys(erros).length) return res.status(400).json({ erro: 'Dados inválidos.', erros });

  const dados = campos(body);
  if (cnpjEmUso(dados.cnpj, id)) return res.status(409).json({ erro: MSG_DUPLICADO });

  db.prepare(
    `UPDATE fornecedores SET nome_empresa=@nome_empresa, cnpj=@cnpj, endereco=@endereco,
       telefone=@telefone, email=@email, contato_principal=@contato_principal WHERE id=@id`
  ).run({ ...dados, id });
  res.json({ mensagem: 'Fornecedor atualizado com sucesso!', fornecedor: buscar(id) });
};

exports.excluir = (req, res) => {
  const info = db.prepare('DELETE FROM fornecedores WHERE id = ?').run(req.params.id);
  if (!info.changes) return res.status(404).json({ erro: MSG_NAO_ENCONTRADO });
  res.json({ mensagem: 'Fornecedor excluído com sucesso!' });
};

// GET /fornecedores/:id/produtos
exports.listarProdutos = (req, res) => {
  if (!buscar(req.params.id)) return res.status(404).json({ erro: MSG_NAO_ENCONTRADO });
  const produtos = db
    .prepare(
      `SELECT p.* FROM produtos p
         JOIN produto_fornecedor pf ON pf.produto_id = p.id
        WHERE pf.fornecedor_id = ? ORDER BY p.nome`
    )
    .all(req.params.id);
  res.json(produtos);
};
