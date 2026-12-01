const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

async function verificarToken(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ erro: 'Token nao enviado' });
  }

  let dados;
  try {
    dados = jwt.verify(token, process.env.JWT_SECRET);
  } catch (e) {
    return res.status(401).json({ erro: 'Token invalido ou expirado' });
  }

  // busca no banco pra pegar o isAdmin atualizado (pode ter mudado depois do login)
  const usuario = await prisma.usuario.findUnique({
    where: { id: dados.id },
    select: { id: true, nome: true, email: true, isAdmin: true },
  });
  if (!usuario) {
    return res.status(401).json({ erro: 'Usuario nao existe mais' });
  }

  req.usuario = usuario;
  next();
}

function somenteAdmin(req, res, next) {
  if (!req.usuario.isAdmin) {
    return res.status(403).json({ erro: 'Acesso permitido somente para administradores' });
  }
  next();
}

module.exports = { verificarToken, somenteAdmin };
