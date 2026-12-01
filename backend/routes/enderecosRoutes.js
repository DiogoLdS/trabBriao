const express = require('express');
const router = express.Router();
const enderecosController = require('../controllers/enderecosController');
const { verificarToken, somenteAdmin } = require('../middlewares/auth');

// a checagem de "dono ou admin" fica dentro do controller
router.get('/enderecos', verificarToken, enderecosController.listarMeusEnderecos);
router.get('/enderecos/todos', verificarToken, somenteAdmin, enderecosController.listarTodosEnderecos);
router.post('/enderecos', verificarToken, enderecosController.criarEndereco);
router.put('/enderecos/:id', verificarToken, enderecosController.atualizarEndereco);
router.delete('/enderecos/:id', verificarToken, enderecosController.excluirEndereco);

module.exports = router;
