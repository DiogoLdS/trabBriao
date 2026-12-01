const prisma = require('../config/db');

const STATUS = ['PENDENTE', 'PREPARANDO', 'SAIU PARA ENTREGA', 'ENTREGUE', 'CANCELADO'];

const incluirRelacoes = {
  usuario: { select: { id: true, nome: true } },
  endereco: true,
  // N:N: os itens ligam o pedido aos produtos
  itens: {
    include: { produto: { select: { id: true, nome: true } } },
  },
};

// usuario comum so mexe no proprio pedido e enquanto ele estiver PENDENTE
// admin pode mexer em qualquer pedido
async function buscarSePodeEditar(req, res) {
  const pedido = await prisma.pedido.findUnique({ where: { id: Number(req.params.id) } });
  if (!pedido) {
    res.status(404).json({ erro: 'Pedido nao encontrado' });
    return null;
  }
  if (!req.usuario.isAdmin) {
    if (pedido.usuarioId !== req.usuario.id) {
      res.status(403).json({ erro: 'Esse pedido e de outro usuario' });
      return null;
    }
    if (pedido.status !== 'PENDENTE') {
      res.status(400).json({ erro: 'So da pra alterar pedido que ainda esta pendente' });
      return null;
    }
  }
  return pedido;
}

// soma quantidade x preco de todos os itens e salva no pedido
async function recalcularTotal(pedidoId) {
  const itens = await prisma.itemPedido.findMany({ where: { pedidoId } });
  let total = 0;
  itens.forEach((item) => {
    total += item.quantidade * item.precoUnitario;
  });
  await prisma.pedido.update({ where: { id: pedidoId }, data: { total } });
}

async function listarMeusPedidos(req, res) {
  const pedidos = await prisma.pedido.findMany({
    where: { usuarioId: req.usuario.id },
    orderBy: { createdAt: 'desc' },
    include: incluirRelacoes,
  });
  res.json(pedidos);
}

async function listarTodosPedidos(req, res) {
  const pedidos = await prisma.pedido.findMany({
    orderBy: { createdAt: 'desc' },
    include: incluirRelacoes,
  });
  res.json(pedidos);
}

async function buscarPedido(req, res) {
  const pedido = await prisma.pedido.findUnique({
    where: { id: Number(req.params.id) },
    include: incluirRelacoes,
  });
  if (!pedido) return res.status(404).json({ erro: 'Pedido nao encontrado' });
  if (pedido.usuarioId !== req.usuario.id && !req.usuario.isAdmin) {
    return res.status(403).json({ erro: 'Esse pedido e de outro usuario' });
  }
  res.json(pedido);
}

// body: { enderecoId, observacao, itens: [{ produtoId, quantidade }] }
async function criarPedido(req, res) {
  const { enderecoId, observacao, itens } = req.body;

  if (!enderecoId) {
    return res.status(400).json({ erro: 'Escolha um endereco de entrega' });
  }
  if (!itens || itens.length === 0) {
    return res.status(400).json({ erro: 'O pedido precisa ter pelo menos um item' });
  }

  const endereco = await prisma.endereco.findUnique({ where: { id: Number(enderecoId) } });
  // cliente so pode usar endereco dele. o admin pode usar o de qualquer cliente,
  // e o pedido fica no nome do dono do endereco
  if (!endereco || (endereco.usuarioId !== req.usuario.id && !req.usuario.isAdmin)) {
    return res.status(400).json({ erro: 'Endereco invalido' });
  }

  // pega o preco atual de cada produto no banco (nao confia no preco que veio do app)
  const itensParaSalvar = [];
  let total = 0;
  for (const item of itens) {
    const produto = await prisma.produto.findUnique({ where: { id: Number(item.produtoId) } });
    if (!produto || !produto.disponivel) {
      return res.status(400).json({ erro: 'Um dos produtos nao esta disponivel' });
    }
    const quantidade = Number(item.quantidade);
    if (!quantidade || quantidade < 1) {
      return res.status(400).json({ erro: 'Quantidade invalida' });
    }
    itensParaSalvar.push({ produtoId: produto.id, quantidade, precoUnitario: produto.preco });
    total += quantidade * produto.preco;
  }

  const pedido = await prisma.pedido.create({
    data: {
      usuarioId: endereco.usuarioId,
      enderecoId: endereco.id,
      observacao,
      total,
      itens: { create: itensParaSalvar },
    },
    include: incluirRelacoes,
  });
  res.status(201).json(pedido);
}

// muda endereco e observacao
async function atualizarPedido(req, res) {
  const pedido = await buscarSePodeEditar(req, res);
  if (!pedido) return;

  const { enderecoId, observacao } = req.body;
  const atualizado = await prisma.pedido.update({
    where: { id: pedido.id },
    data: {
      enderecoId: enderecoId !== undefined ? Number(enderecoId) : undefined,
      observacao,
    },
    include: incluirRelacoes,
  });
  res.json(atualizado);
}

// so admin (a rota ja tem o somenteAdmin)
async function alterarStatus(req, res) {
  const { status } = req.body;
  if (!STATUS.includes(status)) {
    return res.status(400).json({ erro: 'Status invalido' });
  }

  const pedido = await prisma.pedido.update({
    where: { id: Number(req.params.id) },
    data: { status },
    include: incluirRelacoes,
  });
  res.json(pedido);
}

async function excluirPedido(req, res) {
  const pedido = await buscarSePodeEditar(req, res);
  if (!pedido) return;

  // os itens sao apagados junto (onDelete: Cascade)
  await prisma.pedido.delete({ where: { id: pedido.id } });
  res.status(204).send();
}

// ---- itens do pedido (tabela ItemPedido) ----

async function adicionarItem(req, res) {
  const pedido = await buscarSePodeEditar(req, res);
  if (!pedido) return;

  const produto = await prisma.produto.findUnique({ where: { id: Number(req.body.produtoId) } });
  if (!produto || !produto.disponivel) {
    return res.status(400).json({ erro: 'Produto nao disponivel' });
  }

  await prisma.itemPedido.create({
    data: {
      pedidoId: pedido.id,
      produtoId: produto.id,
      quantidade: req.body.quantidade ? Number(req.body.quantidade) : 1,
      precoUnitario: produto.preco,
    },
  });
  await recalcularTotal(pedido.id);
  res.status(201).json({ mensagem: 'Item adicionado' });
}

async function alterarQuantidade(req, res) {
  const pedido = await buscarSePodeEditar(req, res);
  if (!pedido) return;

  const quantidade = Number(req.body.quantidade);
  if (!quantidade || quantidade < 1) {
    return res.status(400).json({ erro: 'Quantidade invalida' });
  }

  await prisma.itemPedido.update({
    where: {
      pedidoId_produtoId: { pedidoId: pedido.id, produtoId: Number(req.params.produtoId) },
    },
    data: { quantidade },
  });
  await recalcularTotal(pedido.id);
  res.json({ mensagem: 'Quantidade alterada' });
}

async function removerItem(req, res) {
  const pedido = await buscarSePodeEditar(req, res);
  if (!pedido) return;

  await prisma.itemPedido.delete({
    where: {
      pedidoId_produtoId: { pedidoId: pedido.id, produtoId: Number(req.params.produtoId) },
    },
  });
  await recalcularTotal(pedido.id);
  res.status(204).send();
}

module.exports = {
  listarMeusPedidos,
  listarTodosPedidos,
  buscarPedido,
  criarPedido,
  atualizarPedido,
  alterarStatus,
  excluirPedido,
  adicionarItem,
  alterarQuantidade,
  removerItem,
};
