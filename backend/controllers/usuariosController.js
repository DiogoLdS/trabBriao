const bcrypt = require('bcryptjs');
const prisma = require('../config/db');

// nunca devolver a senha
const camposPublicos = { id: true, nome: true, email: true, isAdmin: true, createdAt: true };

async function listarUsuarios(req, res) {
  const usuarios = await prisma.usuario.findMany({
    orderBy: { nome: 'asc' },
    select: { ...camposPublicos, _count: { select: { pedidos: true } } },
  });
  res.json(usuarios);
}

async function buscarUsuario(req, res) {
  const usuario = await prisma.usuario.findUnique({
    where: { id: Number(req.params.id) },
    select: {
      ...camposPublicos,
      enderecos: true,
    },
  });
  if (!usuario) return res.status(404).json({ erro: 'Usuario nao encontrado' });
  res.json(usuario);
}

async function criarUsuario(req, res) {
  const { nome, email, senha, isAdmin } = req.body;
  if (!nome || !email || !senha) {
    return res.status(400).json({ erro: 'Preencha nome, email e senha' });
  }
  if (senha.length < 6) {
    return res.status(400).json({ erro: 'A senha precisa ter pelo menos 6 caracteres' });
  }

  const usuario = await prisma.usuario.create({
    data: { nome, email, senha: await bcrypt.hash(senha, 10), isAdmin: Boolean(isAdmin) },
    select: camposPublicos,
  });
  res.status(201).json(usuario);
}

async function atualizarUsuario(req, res) {
  const { nome, email, senha, isAdmin } = req.body;
  const id = Number(req.params.id);

  if (id === req.usuario.id && isAdmin === false) {
    return res.status(400).json({ erro: 'Voce nao pode tirar o seu proprio acesso de admin' });
  }

  const dados = { nome, email };
  if (isAdmin !== undefined) dados.isAdmin = Boolean(isAdmin);
  // senha so muda se mandar uma nova
  if (senha) {
    if (senha.length < 6) {
      return res.status(400).json({ erro: 'A senha precisa ter pelo menos 6 caracteres' });
    }
    dados.senha = await bcrypt.hash(senha, 10);
  }

  const usuario = await prisma.usuario.update({
    where: { id },
    data: dados,
    select: camposPublicos,
  });
  res.json(usuario);
}

// alterna admin / usuario comum
async function alternarAdmin(req, res) {
  const id = Number(req.params.id);
  if (id === req.usuario.id) {
    return res.status(400).json({ erro: 'Voce nao pode alterar o seu proprio acesso de admin' });
  }

  const usuario = await prisma.usuario.findUnique({ where: { id } });
  if (!usuario) return res.status(404).json({ erro: 'Usuario nao encontrado' });

  const atualizado = await prisma.usuario.update({
    where: { id },
    data: { isAdmin: !usuario.isAdmin },
    select: camposPublicos,
  });
  res.json(atualizado);
}

async function excluirUsuario(req, res) {
  const id = Number(req.params.id);
  if (id === req.usuario.id) {
    return res.status(400).json({ erro: 'Voce nao pode excluir a sua propria conta por aqui' });
  }

  // os enderecos e pedidos do usuario sao apagados junto (onDelete: Cascade)
  await prisma.usuario.delete({ where: { id } });
  res.status(204).send();
}

module.exports = {
  listarUsuarios,
  buscarUsuario,
  criarUsuario,
  atualizarUsuario,
  alternarAdmin,
  excluirUsuario,
};
