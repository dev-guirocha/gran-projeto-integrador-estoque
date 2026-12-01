const db = require('../db/database');
const { vazio, validarProduto } = require('./validacao');

const MSG_DUPLICADO = 'Produto com este código de barras já está cadastrado!';
const MSG_NAO_ENCONTRADO = 'Produto não encontrado!';

const campos = (b) => ({
  nome: String(b.nome).trim(),
  codigo_barras: vazio(b.codigo_barras) ? null : String(b.codigo_barras).trim(),
  descricao: String(b.descricao).trim(),
  quantidade: vazio(b.quantidade) ? 0 : Number(b.quantidade),
  categoria: String(b.categoria).trim(),
  data_validade: vazio(b.data_validade) ? null : String(b.data_validade),
  imagem: vazio(b.imagem) ? null : String(b.imagem),
  preco: vazio(b.preco) ? null : Number(b.preco),
});

const buscar = (id) => db.prepare('SELECT * FROM produtos WHERE id = ?').get(id);
const codigoEmUso = (codigo, ignorarId = 0) =>
  codigo !== null &&
  db.prepare('SELECT id FROM produtos WHERE codigo_barras = ? AND id <> ?').get(codigo, ignorarId);

exports.listar = (req, res) => {
  res.json(db.prepare('SELECT * FROM produtos ORDER BY nome').all());
};

exports.obter = (req, res) => {
  const p = buscar(req.params.id);
  if (!p) return res.status(404).json({ erro: MSG_NAO_ENCONTRADO });
  res.json(p);
};

exports.criar = (req, res) => {
  const body = req.body || {};
  const erros = validarProduto(body);
  if (Object.keys(erros).length) return res.status(400).json({ erro: 'Dados inválidos.', erros });

  const dados = campos(body);
  if (codigoEmUso(dados.codigo_barras)) return res.status(409).json({ erro: MSG_DUPLICADO });

  const info = db
    .prepare(
      `INSERT INTO produtos (nome, codigo_barras, descricao, quantidade, categoria, data_validade, imagem, preco)
       VALUES (@nome, @codigo_barras, @descricao, @quantidade, @categoria, @data_validade, @imagem, @preco)`
    )
    .run(dados);
  res.status(201).json({ mensagem: 'Produto cadastrado com sucesso!', produto: buscar(info.lastInsertRowid) });
};

exports.atualizar = (req, res) => {
  const id = Number(req.params.id);
  if (!buscar(id)) return res.status(404).json({ erro: MSG_NAO_ENCONTRADO });

  const body = req.body || {};
  const erros = validarProduto(body);
  if (Object.keys(erros).length) return res.status(400).json({ erro: 'Dados inválidos.', erros });

  const dados = campos(body);
  if (codigoEmUso(dados.codigo_barras, id)) return res.status(409).json({ erro: MSG_DUPLICADO });

  db.prepare(
    `UPDATE produtos SET nome=@nome, codigo_barras=@codigo_barras, descricao=@descricao,
       quantidade=@quantidade, categoria=@categoria, data_validade=@data_validade,
       imagem=@imagem, preco=@preco WHERE id=@id`
  ).run({ ...dados, id });
  res.json({ mensagem: 'Produto atualizado com sucesso!', produto: buscar(id) });
};

exports.excluir = (req, res) => {
  const info = db.prepare('DELETE FROM produtos WHERE id = ?').run(req.params.id);
  if (!info.changes) return res.status(404).json({ erro: MSG_NAO_ENCONTRADO });
  res.json({ mensagem: 'Produto excluído com sucesso!' });
};
