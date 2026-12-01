const prisma = require('../config/db');

async function listarCategorias(req, res) {
  const categorias = await prisma.categoria.findMany({
    orderBy: { nome: 'asc' },
    include: { _count: { select: { produtos: true } } },
  });
  res.json(categorias);
}

async function buscarCategoria(req, res) {
  const categoria = await prisma.categoria.findUnique({
    where: { id: Number(req.params.id) },
    include: { produtos: true },
  });
  if (!categoria) return res.status(404).json({ erro: 'Categoria nao encontrada' });
  res.json(categoria);
}

async function criarCategoria(req, res) {
  const { nome, descricao } = req.body;
  if (!nome) {
    return res.status(400).json({ erro: 'O nome da categoria e obrigatorio' });
  }

  const categoria = await prisma.categoria.create({ data: { nome, descricao } });
  res.status(201).json(categoria);
}

async function atualizarCategoria(req, res) {
  const { nome, descricao } = req.body;

  const categoria = await prisma.categoria.update({
    where: { id: Number(req.params.id) },
    data: { nome, descricao },
  });
  res.json(categoria);
}

async function excluirCategoria(req, res) {
  await prisma.categoria.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
}

module.exports = { listarCategorias, buscarCategoria, criarCategoria, atualizarCategoria, excluirCategoria };
