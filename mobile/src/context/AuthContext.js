import { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as api from '../services/api';

const AuthContext = createContext(null);

const CHAVE_TOKEN = 'token';

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  // ao abrir o app, ve se ja tem um token salvo
  useEffect(() => {
    carregarSessao();
  }, []);

  async function carregarSessao() {
    const token = await AsyncStorage.getItem(CHAVE_TOKEN);
    if (token) {
      api.definirToken(token);
      try {
        const dados = await api.buscarUsuarioLogado();
        setUsuario(dados);
      } catch (e) {
        await sair();
      }
    }
    setCarregando(false);
  }

  async function salvarSessao(dados) {
    await AsyncStorage.setItem(CHAVE_TOKEN, dados.token);
    api.definirToken(dados.token);
    setUsuario(dados.usuario);
  }

  async function entrar(email, senha) {
    const dados = await api.login(email, senha);
    await salvarSessao(dados);
  }

  async function cadastrar(nome, email, senha) {
    const dados = await api.cadastrar(nome, email, senha);
    await salvarSessao(dados);
  }

  async function sair() {
    await AsyncStorage.removeItem(CHAVE_TOKEN);
    api.definirToken(null);
    setUsuario(null);
  }

  const value = {
    usuario,
    carregando,
    estaLogado: !!usuario,
    entrar,
    cadastrar,
    sair,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
