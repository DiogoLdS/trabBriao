import axios from 'axios';
import { Platform } from 'react-native';

// no celular: IP do computador onde a API esta rodando (ver com ipconfig).
// O celular precisa estar na mesma rede wi-fi. No navegador do PC usa localhost.
const IP_DO_PC = '192.168.2.110';

const api = axios.create({
  baseURL: Platform.OS === 'web' ? 'http://localhost:3000' : `http://${IP_DO_PC}:3000`,
  headers: {
    'Content-Type': 'application/json',
  },
});

// o AuthContext chama isso depois do login pra mandar o token em todas as requisicoes
export function definirToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

// faz a requisicao e, se der erro, joga um Error com a mensagem que a API mandou
async function request(config) {
  try {
    const response = await api(config);
    return response.data;
  } catch (error) {
    const mensagem = error.response?.data?.erro || 'Nao foi possivel conectar com o servidor';
    throw new Error(mensagem);
  }
}

// ---- autenticacao ----
export function login(email, senha) {
  return request({ url: '/auth/login', method: 'POST', data: { email, senha } });
}

export function cadastrar(nome, email, senha) {
  return request({ url: '/auth/cadastro', method: 'POST', data: { nome, email, senha } });
}

export function buscarUsuarioLogado() {
  return request({ url: '/auth/me' });
}

// ---- categorias ----
export function listarCategorias() {
  return request({ url: '/categorias' });
}

export function criarCategoria(dados) {
  return request({ url: '/categorias', method: 'POST', data: dados });
}

export function atualizarCategoria(id, dados) {
  return request({ url: `/categorias/${id}`, method: 'PUT', data: dados });
}

export function excluirCategoria(id) {
  return request({ url: `/categorias/${id}`, method: 'DELETE' });
}

// ---- produtos ----
export function listarProdutos() {
  return request({ url: '/produtos' });
}

export function criarProduto(dados) {
  return request({ url: '/produtos', method: 'POST', data: dados });
}

export function atualizarProduto(id, dados) {
  return request({ url: `/produtos/${id}`, method: 'PUT', data: dados });
}

export function excluirProduto(id) {
  return request({ url: `/produtos/${id}`, method: 'DELETE' });
}

// ---- enderecos ----
export function listarMeusEnderecos() {
  return request({ url: '/enderecos' });
}

export function listarTodosEnderecos() {
  return request({ url: '/enderecos/todos' });
}

export function criarEndereco(dados) {
  return request({ url: '/enderecos', method: 'POST', data: dados });
}

export function atualizarEndereco(id, dados) {
  return request({ url: `/enderecos/${id}`, method: 'PUT', data: dados });
}

export function excluirEndereco(id) {
  return request({ url: `/enderecos/${id}`, method: 'DELETE' });
}

// ---- pedidos ----
export function listarMeusPedidos() {
  return request({ url: '/pedidos' });
}

export function listarTodosPedidos() {
  return request({ url: '/pedidos/todos' });
}

export function buscarPedido(id) {
  return request({ url: `/pedidos/${id}` });
}

export function criarPedido(dados) {
  return request({ url: '/pedidos', method: 'POST', data: dados });
}

export function atualizarPedido(id, dados) {
  return request({ url: `/pedidos/${id}`, method: 'PUT', data: dados });
}

export function alterarStatus(id, status) {
  return request({ url: `/pedidos/${id}/status`, method: 'PATCH', data: { status } });
}

export function excluirPedido(id) {
  return request({ url: `/pedidos/${id}`, method: 'DELETE' });
}

// ---- itens do pedido (tabela N:N) ----
export function adicionarItem(pedidoId, produtoId) {
  return request({ url: `/pedidos/${pedidoId}/itens`, method: 'POST', data: { produtoId } });
}

export function alterarQuantidade(pedidoId, produtoId, quantidade) {
  return request({ url: `/pedidos/${pedidoId}/itens/${produtoId}`, method: 'PUT', data: { quantidade } });
}

export function removerItem(pedidoId, produtoId) {
  return request({ url: `/pedidos/${pedidoId}/itens/${produtoId}`, method: 'DELETE' });
}

// ---- usuarios (admin) ----
export function listarUsuarios() {
  return request({ url: '/usuarios' });
}

export function criarUsuario(dados) {
  return request({ url: '/usuarios', method: 'POST', data: dados });
}

export function atualizarUsuario(id, dados) {
  return request({ url: `/usuarios/${id}`, method: 'PUT', data: dados });
}

export function excluirUsuario(id) {
  return request({ url: `/usuarios/${id}`, method: 'DELETE' });
}

export function alternarAdmin(id) {
  return request({ url: `/usuarios/${id}/admin`, method: 'PATCH' });
}
