const { Router } = require('express');
const c = require('../controllers/produtoController');
const a = require('../controllers/associacaoController');

const router = Router();
router.get('/', c.listar);
router.get('/:id', c.obter);
router.post('/', c.criar);
router.put('/:id', c.atualizar);
router.delete('/:id', c.excluir);

// Associação produto ↔ fornecedor
router.get('/:id/fornecedores', a.listarFornecedores);
router.post('/:id/fornecedores', a.associar);
router.delete('/:id/fornecedores/:fornecedorId', a.desassociar);

module.exports = router;
