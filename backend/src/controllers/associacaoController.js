// Associação N:N entre produtos e fornecedores (tabela produto_fornecedor).
const db = require('../db/database');

const produtoExiste = (id) => db.prepare('SELECT id FROM produtos WHERE id = ?').get(id);
const fornecedorExiste = (id) => db.prepare('SELECT id FROM fornecedores WHERE id = ?').get(id);

// GET /produtos/:id/fornecedores
exports.listarFornecedores = (req, res) => {
  if (!produtoExiste(req.params.id)) return res.status(404).json({ erro: 'Produto não encontrado!' });
  const fornecedores = db
    .prepare(
      `SELECT f.* FROM fornecedores f
         JOIN produto_fornecedor pf ON pf.fornecedor_id = f.id
        WHERE pf.produto_id = ? ORDER BY f.nome_empresa`
    )
    .all(req.params.id);
  res.json(fornecedores);
};

// POST /produtos/:id/fornecedores  { fornecedor_id }
exports.associar = (req, res) => {
  const produtoId = Number(req.params.id);
  const fornecedorId = Number((req.body || {}).fornecedor_id);

  if (!Number.isInteger(fornecedorId) || fornecedorId <= 0)
    return res.status(400).json({ erro: 'Dados inválidos.', erros: { fornecedor_id: 'Selecione um fornecedor.' } });
  if (!produtoExiste(produtoId)) return res.status(404).json({ erro: 'Produto não encontrado!' });
  if (!fornecedorExiste(fornecedorId)) return res.status(404).json({ erro: 'Fornecedor não encontrado!' });

  const jaExiste = db
    .prepare('SELECT 1 FROM produto_fornecedor WHERE produto_id = ? AND fornecedor_id = ?')
    .get(produtoId, fornecedorId);
  if (jaExiste) return res.status(409).json({ erro: 'Fornecedor já está associado a este produto!' });

  db.prepare('INSERT INTO produto_fornecedor (produto_id, fornecedor_id) VALUES (?, ?)').run(produtoId, fornecedorId);
  res.status(201).json({ mensagem: 'Fornecedor associado com sucesso ao produto!' });
};

// DELETE /produtos/:id/fornecedores/:fornecedorId
exports.desassociar = (req, res) => {
  const info = db
    .prepare('DELETE FROM produto_fornecedor WHERE produto_id = ? AND fornecedor_id = ?')
    .run(req.params.id, req.params.fornecedorId);
  if (!info.changes) return res.status(404).json({ erro: 'Associação não encontrada!' });
  res.json({ mensagem: 'Fornecedor desassociado com sucesso!' });
};
