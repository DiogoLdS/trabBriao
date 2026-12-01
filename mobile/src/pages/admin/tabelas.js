import * as api from '../../services/api';
import dinheiro from '../../dinheiro';

// configuracao de cada tabela que o admin gerencia.
// as telas AdminLista e AdminForm usam isso pra saber quais funcoes da API chamar e quais campos mostrar.
// tipos de campo: texto (padrao), numero, senha, simNao (true/false) e opcoes (escolher de uma lista)
const tabelas = {
  usuarios: {
    titulo: 'Usuarios',
    listar: api.listarUsuarios,
    criar: api.criarUsuario,
    atualizar: api.atualizarUsuario,
    excluir: api.excluirUsuario,
    campos: [
      { nome: 'nome', label: 'Nome' },
      { nome: 'email', label: 'Email' },
      { nome: 'senha', label: 'Senha (na edicao, deixe vazio pra nao mudar)', senha: true },
    ],
    principal: (item) => item.nome,
    detalhe: (item) => `${item.email} - ${item.isAdmin ? 'admin' : 'cliente'}`,
  },
  categorias: {
    titulo: 'Categorias',
    listar: api.listarCategorias,
    criar: api.criarCategoria,
    atualizar: api.atualizarCategoria,
    excluir: api.excluirCategoria,
    campos: [
      { nome: 'nome', label: 'Nome' },
      { nome: 'descricao', label: 'Descricao' },
    ],
    principal: (item) => item.nome,
    detalhe: (item) => `${item._count.produtos} produto(s)`,
  },
  produtos: {
    titulo: 'Produtos',
    listar: api.listarProdutos,
    criar: api.criarProduto,
    atualizar: api.atualizarProduto,
    excluir: api.excluirProduto,
    campos: [
      { nome: 'nome', label: 'Nome' },
      { nome: 'descricao', label: 'Descricao' },
      { nome: 'preco', label: 'Preco', numero: true },
      { nome: 'categoriaId', label: 'Categoria', opcoes: api.listarCategorias, textoOpcao: (c) => c.nome },
      { nome: 'disponivel', label: 'Disponivel', simNao: true },
    ],
    principal: (item) => item.nome,
    detalhe: (item) =>
      `${item.categoria.nome} - ${dinheiro(item.preco)}${item.disponivel ? '' : ' (indisponivel)'}`,
  },
  enderecos: {
    titulo: 'Enderecos',
    listar: api.listarTodosEnderecos,
    criar: api.criarEndereco,
    atualizar: api.atualizarEndereco,
    excluir: api.excluirEndereco,
    campos: [
      { nome: 'usuarioId', label: 'Usuario', opcoes: api.listarUsuarios, textoOpcao: (u) => u.nome, soCriar: true },
      { nome: 'rua', label: 'Rua' },
      { nome: 'numero', label: 'Numero' },
      { nome: 'bairro', label: 'Bairro' },
      { nome: 'complemento', label: 'Complemento' },
    ],
    principal: (item) => `${item.rua}, ${item.numero}`,
    detalhe: (item) => `${item.bairro} - ${item.usuario.nome}`,
  },
};

export default tabelas;
