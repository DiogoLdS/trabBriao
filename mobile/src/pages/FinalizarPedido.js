import { useCallback, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as api from '../services/api';
import { useAuth } from '../context/AuthContext';
import dinheiro from '../dinheiro';
import estilos from '../estilos';

// recebe os itens do carrinho pela navegacao: [{ produto, quantidade }]
export default function FinalizarPedido({ navigation, route }) {
  const itens = route.params.itens;
  const { usuario } = useAuth();
  const total = itens.reduce((soma, item) => soma + item.produto.preco * item.quantidade, 0);

  const [enderecos, setEnderecos] = useState([]);
  const [enderecoId, setEnderecoId] = useState(null);
  const [observacao, setObservacao] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  // recarrega ao voltar da tela de cadastrar endereco
  useFocusEffect(
    useCallback(() => {
      carregarEnderecos();
    }, [])
  );

  async function carregarEnderecos() {
    try {
      // o admin pode fazer pedido pra qualquer cliente, entao ve todos os enderecos
      const lista = usuario.isAdmin ? await api.listarTodosEnderecos() : await api.listarMeusEnderecos();
      setEnderecos(lista);
      if (lista.length > 0 && !enderecoId) setEnderecoId(lista[0].id);
    } catch (e) {
      setErro(e.message);
    }
  }

  async function confirmar() {
    setErro('');
    setEnviando(true);
    try {
      await api.criarPedido({
        enderecoId,
        observacao,
        itens: itens.map((item) => ({ produtoId: item.produto.id, quantidade: item.quantidade })),
      });
      navigation.popTo('Abas', { screen: 'Cardapio', params: { pedidoFeito: true } });
    } catch (e) {
      setErro(e.message);
      setEnviando(false);
    }
  }

  return (
    <ScrollView style={estilos.tela}>
      <Text style={estilos.itemTitulo}>Itens</Text>
      {itens.map((item) => (
        <Text key={item.produto.id}>
          {item.quantidade}x {item.produto.nome} - {dinheiro(item.produto.preco * item.quantidade)}
        </Text>
      ))}
      <Text style={[estilos.itemTitulo, { marginTop: 8, marginBottom: 16 }]}>Total: {dinheiro(total)}</Text>

      <Text style={estilos.label}>Endereco de entrega</Text>
      {enderecos.length === 0 ? <Text style={{ marginBottom: 8 }}>Voce ainda nao tem endereco cadastrado.</Text> : null}
      <View style={estilos.linha}>
        {enderecos.map((e) => (
          <Text
            key={e.id}
            style={[estilos.opcao, enderecoId === e.id && estilos.opcaoSelecionada]}
            onPress={() => setEnderecoId(e.id)}
          >
            {e.rua}, {e.numero}
            {usuario.isAdmin ? ` (${e.usuario.nome})` : ''}
          </Text>
        ))}
        <Text style={estilos.opcao} onPress={() => navigation.navigate('EnderecoForm')}>
          + Novo endereco
        </Text>
      </View>

      <Text style={estilos.label}>Observacao</Text>
      <TextInput style={estilos.input} value={observacao} onChangeText={setObservacao} />

      {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

      <TouchableOpacity style={[estilos.botao, { marginBottom: 32 }]} onPress={confirmar} disabled={enviando}>
        <Text style={estilos.textoBotao}>{enviando ? 'Enviando...' : 'Confirmar pedido'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
