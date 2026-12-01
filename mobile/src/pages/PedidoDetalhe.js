import { useCallback, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuth } from '../context/AuthContext';
import * as api from '../services/api';
import confirmar from '../confirmar';
import dinheiro from '../dinheiro';
import estilos from '../estilos';

const STATUS = ['PENDENTE', 'PREPARANDO', 'SAIU PARA ENTREGA', 'ENTREGUE', 'CANCELADO'];

export default function PedidoDetalhe({ navigation, route }) {
  const { usuario } = useAuth();
  const [pedido, setPedido] = useState(null);
  const [produtos, setProdutos] = useState([]);
  const [observacao, setObservacao] = useState('');
  const [erro, setErro] = useState('');

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  );

  async function carregar() {
    setErro('');
    try {
      const dados = await api.buscarPedido(route.params.id);
      setPedido(dados);
      setObservacao(dados.observacao || '');
      const todos = await api.listarProdutos();
      setProdutos(todos.filter((p) => p.disponivel));
    } catch (e) {
      setErro(e.message);
    }
  }

  // executa uma alteracao na API e recarrega a tela
  async function alterar(funcao) {
    setErro('');
    try {
      await funcao();
      await carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  function mudarQuantidade(item, valor) {
    const nova = item.quantidade + valor;
    if (nova <= 0) {
      alterar(() => api.removerItem(pedido.id, item.produtoId));
    } else {
      alterar(() => api.alterarQuantidade(pedido.id, item.produtoId, nova));
    }
  }

  function excluir() {
    confirmar('Excluir este pedido?', async () => {
      try {
        await api.excluirPedido(pedido.id);
        navigation.goBack();
      } catch (e) {
        setErro(e.message);
      }
    });
  }

  if (!pedido) {
    return erro ? <Text style={estilos.erro}>{erro}</Text> : <ActivityIndicator style={{ marginTop: 32 }} size="large" />;
  }

  // usuario comum so edita o proprio pedido enquanto estiver pendente; admin edita qualquer um
  const podeEditar = usuario.isAdmin || (pedido.usuarioId === usuario.id && pedido.status === 'PENDENTE');

  // produtos que ainda nao estao no pedido
  const idsNoPedido = pedido.itens.map((item) => item.produtoId);
  const disponiveis = produtos.filter((p) => !idsNoPedido.includes(p.id));

  return (
    <ScrollView style={estilos.tela}>
      <Text style={estilos.titulo}>Pedido #{pedido.id}</Text>
      <Text>Status: {pedido.status}</Text>
      <Text>Cliente: {pedido.usuario.nome}</Text>
      <Text>
        Entrega: {pedido.endereco.rua}, {pedido.endereco.numero} - {pedido.endereco.bairro}
      </Text>
      <Text>Feito em: {new Date(pedido.createdAt).toLocaleString('pt-BR')}</Text>

      {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

      {usuario.isAdmin ? (
        <View style={{ marginTop: 16 }}>
          <Text style={estilos.label}>Mudar status (admin):</Text>
          <View style={estilos.linha}>
            {STATUS.map((s) => (
              <Text
                key={s}
                style={[estilos.opcao, pedido.status === s && estilos.opcaoSelecionada]}
                onPress={() => alterar(() => api.alterarStatus(pedido.id, s))}
              >
                {s}
              </Text>
            ))}
          </View>
        </View>
      ) : null}

      <Text style={[estilos.itemTitulo, { marginTop: 16 }]}>Itens</Text>
      {pedido.itens.map((item) => (
        <View key={item.produtoId} style={estilos.item}>
          <Text>
            {item.quantidade}x {item.produto.nome} ({dinheiro(item.precoUnitario)} cada)
          </Text>

          {podeEditar ? (
            <View style={[estilos.linha, { marginTop: 8, marginBottom: 0 }]}>
              <Text style={estilos.opcao} onPress={() => mudarQuantidade(item, -1)}>
                -
              </Text>
              <Text style={estilos.opcao} onPress={() => mudarQuantidade(item, 1)}>
                +
              </Text>
              <Text style={estilos.opcao} onPress={() => alterar(() => api.removerItem(pedido.id, item.produtoId))}>
                Remover
              </Text>
            </View>
          ) : null}
        </View>
      ))}
      <Text style={[estilos.itemTitulo, { marginTop: 8 }]}>Total: {dinheiro(pedido.total)}</Text>

      {podeEditar && disponiveis.length > 0 ? (
        <View>
          <Text style={{ marginTop: 16 }}>Adicionar produto (toque):</Text>
          <View style={estilos.linha}>
            {disponiveis.map((p) => (
              <Text key={p.id} style={estilos.opcao} onPress={() => alterar(() => api.adicionarItem(pedido.id, p.id))}>
                {p.nome}
              </Text>
            ))}
          </View>
        </View>
      ) : null}

      {podeEditar ? (
        <View style={{ marginTop: 16, marginBottom: 32 }}>
          <Text style={estilos.label}>Observacao</Text>
          <TextInput style={estilos.input} value={observacao} onChangeText={setObservacao} />
          <TouchableOpacity
            style={estilos.botao}
            onPress={() => alterar(() => api.atualizarPedido(pedido.id, { observacao }))}
          >
            <Text style={estilos.textoBotao}>Salvar observacao</Text>
          </TouchableOpacity>
          <TouchableOpacity style={estilos.botaoPerigo} onPress={excluir}>
            <Text style={estilos.textoBotao}>Excluir pedido</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <Text style={{ marginTop: 16, marginBottom: 32 }}>
          {pedido.observacao ? `Observacao: ${pedido.observacao}` : ''}
        </Text>
      )}
    </ScrollView>
  );
}
