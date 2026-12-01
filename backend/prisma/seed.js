const bcrypt = require('bcryptjs');
const prisma = require('../config/db');

async function main() {
  // limpa tudo antes (ordem importa por causa das FKs)
  await prisma.itemPedido.deleteMany();
  await prisma.pedido.deleteMany();
  await prisma.endereco.deleteMany();
  await prisma.produto.deleteMany();
  await prisma.categoria.deleteMany();
  await prisma.usuario.deleteMany();

  const senha = await bcrypt.hash('123456', 10);

  await prisma.usuario.create({
    data: { nome: 'Administrador', email: 'admin@teste.com', senha, isAdmin: true },
  });
  const ana = await prisma.usuario.create({
    data: { nome: 'Ana', email: 'ana@teste.com', senha },
  });
  const pedro = await prisma.usuario.create({
    data: { nome: 'Pedro', email: 'pedro@teste.com', senha },
  });

  const lanches = await prisma.categoria.create({ data: { nome: 'Lanches' } });
  const pizzas = await prisma.categoria.create({ data: { nome: 'Pizzas' } });
  const bebidas = await prisma.categoria.create({ data: { nome: 'Bebidas' } });
  const sobremesas = await prisma.categoria.create({ data: { nome: 'Sobremesas' } });

  const xburguer = await prisma.produto.create({
    data: { nome: 'X-Burguer', descricao: 'Pao, hamburguer, queijo', preco: 22.0, categoriaId: lanches.id },
  });
  const xsalada = await prisma.produto.create({
    data: { nome: 'X-Salada', descricao: 'Pao, hamburguer, queijo, alface e tomate', preco: 25.0, categoriaId: lanches.id },
  });
  const calabresa = await prisma.produto.create({
    data: { nome: 'Pizza Calabresa', descricao: 'Media, 6 fatias', preco: 45.0, categoriaId: pizzas.id },
  });
  await prisma.produto.create({
    data: { nome: 'Pizza Marguerita', descricao: 'Media, 6 fatias', preco: 48.0, categoriaId: pizzas.id },
  });
  const refri = await prisma.produto.create({
    data: { nome: 'Refrigerante lata', preco: 6.0, categoriaId: bebidas.id },
  });
  await prisma.produto.create({
    data: { nome: 'Suco natural', preco: 9.0, categoriaId: bebidas.id },
  });
  const pudim = await prisma.produto.create({
    data: { nome: 'Pudim', preco: 12.0, categoriaId: sobremesas.id },
  });
  await prisma.produto.create({
    data: { nome: 'Sorvete', preco: 10.0, categoriaId: sobremesas.id, disponivel: false },
  });

  const casaAna = await prisma.endereco.create({
    data: { rua: 'Rua Dom Pedro II', numero: '120', bairro: 'Centro', usuarioId: ana.id },
  });
  await prisma.endereco.create({
    data: { rua: 'Av. Italia', numero: '500', bairro: 'Carreiros', complemento: 'Bloco B', usuarioId: ana.id },
  });
  const casaPedro = await prisma.endereco.create({
    data: { rua: 'Rua General Neto', numero: '45', bairro: 'Cidade Nova', usuarioId: pedro.id },
  });

  // pedidos ja com os itens (N:N)
  await prisma.pedido.create({
    data: {
      usuarioId: ana.id,
      enderecoId: casaAna.id,
      status: 'ENTREGUE',
      total: 2 * 22 + 2 * 6,
      itens: {
        create: [
          { produtoId: xburguer.id, quantidade: 2, precoUnitario: 22 },
          { produtoId: refri.id, quantidade: 2, precoUnitario: 6 },
        ],
      },
    },
  });

  await prisma.pedido.create({
    data: {
      usuarioId: ana.id,
      enderecoId: casaAna.id,
      observacao: 'Sem cebola',
      total: 45 + 12,
      itens: {
        create: [
          { produtoId: calabresa.id, quantidade: 1, precoUnitario: 45 },
          { produtoId: pudim.id, quantidade: 1, precoUnitario: 12 },
        ],
      },
    },
  });

  await prisma.pedido.create({
    data: {
      usuarioId: pedro.id,
      enderecoId: casaPedro.id,
      status: 'PREPARANDO',
      total: 25 + 6,
      itens: {
        create: [
          { produtoId: xsalada.id, quantidade: 1, precoUnitario: 25 },
          { produtoId: refri.id, quantidade: 1, precoUnitario: 6 },
        ],
      },
    },
  });

  console.log('Seed concluido');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
