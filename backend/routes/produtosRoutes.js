const express = require('express');
const router = express.Router();
const produtosController = require('../controllers/produtosController');
const { verificarToken, somenteAdmin } = require('../middlewares/auth');

router.get('/produtos', verificarToken, produtosController.listarProdutos);
router.get('/produtos/:id', verificarToken, produtosController.buscarProduto);

router.post('/produtos', verificarToken, somenteAdmin, produtosController.criarProduto);
router.put('/produtos/:id', verificarToken, somenteAdmin, produtosController.atualizarProduto);
router.delete('/produtos/:id', verificarToken, somenteAdmin, produtosController.excluirProduto);

module.exports = router;
