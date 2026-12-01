const prisma = require('../config/db');

// so o dono do endereco ou um admin pode alterar
async function buscarSePodeEditar(req, res) {
  const endereco = await prisma.endereco.findUnique({ where: { id: Number(req.params.id) } });
  if (!endereco) {
    res.status(404).json({ erro: 'Endereco nao encontrado' });
    return null;
  }
  if (endereco.usuarioId !== req.usuario.id && !req.usuario.isAdmin) {
    res.status(403).json({ erro: 'Esse endereco e de outro usuario' });
    return null;
  }
  return endereco;
}

async function listarMeusEnderecos(req, res) {
  const enderecos = await prisma.endereco.findMany({
    where: { usuarioId: req.usuario.id },
    orderBy: { id: 'asc' },
  });
  res.json(enderecos);
}

// admin ve os enderecos de todo mundo
async function listarTodosEnderecos(req, res) {
  const enderecos = await prisma.endereco.findMany({
    orderBy: { id: 'asc' },
    include: { usuario: { select: { id: true, nome: true } } },
  });
  res.json(enderecos);
}

async function criarEndereco(req, res) {
  const { rua, numero, bairro, complemento } = req.body;
  if (!rua || !numero || !bairro) {
    return res.status(400).json({ erro: 'Rua, numero e bairro sao obrigatorios' });
  }

  // admin pode cadastrar endereco pra outro usuario
  let usuarioId = req.usuario.id;
  if (req.usuario.isAdmin && req.body.usuarioId) {
    usuarioId = Number(req.body.usuarioId);
  }

  const endereco = await prisma.endereco.create({
    data: { rua, numero, bairro, complemento, usuarioId },
  });
  res.status(201).json(endereco);
}

async function atualizarEndereco(req, res) {
  const endereco = await buscarSePodeEditar(req, res);
  if (!endereco) return;

  const { rua, numero, bairro, complemento } = req.body;
  const atualizado = await prisma.endereco.update({
    where: { id: endereco.id },
    data: { rua, numero, bairro, complemento },
  });
  res.json(atualizado);
}

async function excluirEndereco(req, res) {
  const endereco = await buscarSePodeEditar(req, res);
  if (!endereco) return;

  await prisma.endereco.delete({ where: { id: endereco.id } });
  res.status(204).send();
}

module.exports = {
  listarMeusEnderecos,
  listarTodosEnderecos,
  criarEndereco,
  atualizarEndereco,
  excluirEndereco,
};
