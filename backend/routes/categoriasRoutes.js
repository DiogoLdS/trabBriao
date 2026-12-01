const express = require('express');
const router = express.Router();
const categoriasController = require('../controllers/categoriasController');
const { verificarToken, somenteAdmin } = require('../middlewares/auth');

// qualquer usuario logado pode ver
router.get('/categorias', verificarToken, categoriasController.listarCategorias);
router.get('/categorias/:id', verificarToken, categoriasController.buscarCategoria);

// so admin pode alterar
router.post('/categorias', verificarToken, somenteAdmin, categoriasController.criarCategoria);
router.put('/categorias/:id', verificarToken, somenteAdmin, categoriasController.atualizarCategoria);
router.delete('/categorias/:id', verificarToken, somenteAdmin, categoriasController.excluirCategoria);

module.exports = router;
