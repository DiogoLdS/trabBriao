const express = require('express');
const router = express.Router();
const pedidosController = require('../controllers/pedidosController');
const { verificarToken, somenteAdmin } = require('../middlewares/auth');

router.get('/pedidos', verificarToken, pedidosController.listarMeusPedidos);
router.get('/pedidos/todos', verificarToken, somenteAdmin, pedidosController.listarTodosPedidos);
router.get('/pedidos/:id', verificarToken, pedidosController.buscarPedido);
router.post('/pedidos', verificarToken, pedidosController.criarPedido);
router.put('/pedidos/:id', verificarToken, pedidosController.atualizarPedido);
router.patch('/pedidos/:id/status', verificarToken, somenteAdmin, pedidosController.alterarStatus);
router.delete('/pedidos/:id', verificarToken, pedidosController.excluirPedido);

// N:N - itens do pedido
router.post('/pedidos/:id/itens', verificarToken, pedidosController.adicionarItem);
router.put('/pedidos/:id/itens/:produtoId', verificarToken, pedidosController.alterarQuantidade);
router.delete('/pedidos/:id/itens/:produtoId', verificarToken, pedidosController.removerItem);

module.exports = router;
