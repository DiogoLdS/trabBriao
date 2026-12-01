const prisma = require('../config/db');

// equivalente a um JOIN com a tabela de categorias
async function listarProdutos(req, res) {
  const produtos = await prisma.produto.findMany({
    orderBy: { nome: 'asc' },
    include: { categoria: { select: { id: true, nome: true } } },
  });
  res.json(produtos);
}

async function buscarProduto(req, res) {
  const produto = await prisma.produto.findUnique({
    where: { id: Number(req.params.id) },
    include: { categoria: { select: { id: true, nome: true } } },
  });
  if (!produto) return res.status(404).json({ erro: 'Produto nao encontrado' });
  res.json(produto);
}

function lerDados(body) {
  return {
    nome: body.nome,
    descricao: body.descricao,
    preco: body.preco !== undefined ? Number(body.preco) : undefined,
    disponivel: body.disponivel !== undefined ? Boolean(body.disponivel) : undefined,
    categoriaId: body.categoriaId !== undefined ? Number(body.categoriaId) : undefined,
  };
}

async function criarProduto(req, res) {
  const dados = lerDados(req.body);
  if (!dados.nome || !dados.preco || !dados.categoriaId) {
    return res.status(400).json({ erro: 'Nome, preco e categoria sao obrigatorios' });
  }

  const produto = await prisma.produto.create({ data: dados });
  res.status(201).json(produto);
}

async function atualizarProduto(req, res) {
  const produto = await prisma.produto.update({
    where: { id: Number(req.params.id) },
    data: lerDados(req.body),
  });
  res.json(produto);
}

async function excluirProduto(req, res) {
  await prisma.produto.delete({ where: { id: Number(req.params.id) } });
  res.status(204).send();
}

module.exports = { listarProdutos, buscarProduto, criarProduto, atualizarProduto, excluirProduto };
