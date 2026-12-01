const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { verificarToken } = require('../middlewares/auth');

router.post('/auth/cadastro', authController.cadastrar);
router.post('/auth/login', authController.login);
router.get('/auth/me', verificarToken, authController.usuarioLogado);

module.exports = router;
