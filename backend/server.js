const express = require('express');
const cors = require('cors');
const { Prisma } = require('@prisma/client');

const authRoutes = require('./routes/authRoutes');
const categoriasRoutes = require('./routes/categoriasRoutes');
const produtosRoutes = require('./routes/produtosRoutes');
const enderecosRoutes = require('./routes/enderecosRoutes');
const pedidosRoutes = require('./routes/pedidosRoutes');
const usuariosRoutes = require('./routes/usuariosRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ mensagem: 'API do Delivery funcionando' });
});

app.use(authRoutes);
app.use(categoriasRoutes);
app.use(produtosRoutes);
app.use(enderecosRoutes);
app.use(pedidosRoutes);
app.use(usuariosRoutes);

// tratamento de erros: o express 5 manda pra ca os erros dos controllers async
app.use((err, req, res, next) => {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json({ erro: 'Ja existe um registro com esse valor' });
    }
    if (err.code === 'P2025') {
      return res.status(404).json({ erro: 'Registro nao encontrado' });
    }
    if (err.code === 'P2003') {
      return res.status(400).json({ erro: 'Nao e possivel: existem registros ligados a este' });
    }
  }
  if (err instanceof Prisma.PrismaClientValidationError) {
    return res.status(400).json({ erro: 'Dados invalidos' });
  }

  console.error(err);
  res.status(500).json({ erro: 'Erro interno no servidor' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});
