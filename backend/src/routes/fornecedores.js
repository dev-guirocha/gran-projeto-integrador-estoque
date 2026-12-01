const { Router } = require('express');
const c = require('../controllers/fornecedorController');

const router = Router();
router.get('/', c.listar);
router.get('/:id', c.obter);
router.post('/', c.criar);
router.put('/:id', c.atualizar);
router.delete('/:id', c.excluir);
router.get('/:id/produtos', c.listarProdutos);

module.exports = router;
