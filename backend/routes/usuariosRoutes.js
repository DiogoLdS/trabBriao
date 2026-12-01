const express = require('express');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');
const { verificarToken, somenteAdmin } = require('../middlewares/auth');

// todas as rotas de usuarios sao so de admin
router.get('/usuarios', verificarToken, somenteAdmin, usuariosController.listarUsuarios);
router.get('/usuarios/:id', verificarToken, somenteAdmin, usuariosController.buscarUsuario);
router.post('/usuarios', verificarToken, somenteAdmin, usuariosController.criarUsuario);
router.put('/usuarios/:id', verificarToken, somenteAdmin, usuariosController.atualizarUsuario);
router.patch('/usuarios/:id/admin', verificarToken, somenteAdmin, usuariosController.alternarAdmin);
router.delete('/usuarios/:id', verificarToken, somenteAdmin, usuariosController.excluirUsuario);

module.exports = router;
