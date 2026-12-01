import { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as api from '../services/api';
import dinheiro from '../dinheiro';
import estilos from '../estilos';

export default function Cardapio({ navigation, route }) {
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaId, setCategoriaId] = useState(null); // null = todas
  const [carrinho, setCarrinho] = useState({}); // { produtoId: quantidade }
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [mensagem, setMensagem] = useState('');

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  );

  // a tela FinalizarPedido manda pedidoFeito=true depois de salvar
  useEffect(() => {
    if (route.params?.pedidoFeito) {
      setCarrinho({});
      setMensagem('Pedido enviado! Acompanhe em Meus pedidos.');
      navigation.setParams({ pedidoFeito: false });
    }
  }, [route.params?.pedidoFeito]);

  async function carregar() {
    setErro('');
    try {
      const todos = await api.listarProdutos();
      setProdutos(todos.filter((p) => p.disponivel));
      setCategorias(await api.listarCategorias());
    } catch (e) {
      setErro(e.message);
    }
    setCarregando(false);
  }

  function mudarQuantidade(produtoId, valor) {
    const atual = carrinho[produtoId] || 0;
    const nova = atual + valor;
    const copia = { ...carrinho };
    if (nova <= 0) {
      delete copia[produtoId];
    } else {
      copia[produtoId] = nova;
    }
    setCarrinho(copia);
    setMensagem('');
  }

  // transforma o objeto do carrinho numa lista de { produto, quantidade }
  const itens = Object.keys(carrinho).map((id) => ({
    produto: produtos.find((p) => p.id === Number(id)),
    quantidade: carrinho[id],
  }));
  const total = itens.reduce((soma, item) => soma + item.produto.preco * item.quantidade, 0);

  const produtosFiltrados = categoriaId ? produtos.filter((p) => p.categoriaId === categoriaId) : produtos;

  if (carregando) {
    return <ActivityIndicator style={{ marginTop: 32 }} size="large" />;
  }

  return (
    <View style={estilos.tela}>
      {erro ? (
        <Text style={estilos.erro} onPress={carregar}>
          {erro} (toque para tentar de novo)
        </Text>
      ) : null}
      {mensagem ? <Text style={estilos.sucesso}>{mensagem}</Text> : null}

      <View style={estilos.linha}>
        <Text
          style={[estilos.opcao, categoriaId === null && estilos.opcaoSelecionada]}
          onPress={() => setCategoriaId(null)}
        >
          Todas
        </Text>
        {categorias.map((c) => (
          <Text
            key={c.id}
            style={[estilos.opcao, categoriaId === c.id && estilos.opcaoSelecionada]}
            onPress={() => setCategoriaId(c.id)}
          >
            {c.nome}
          </Text>
        ))}
      </View>

      <FlatList
        data={produtosFiltrados}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<Text>Nenhum produto nessa categoria.</Text>}
        renderItem={({ item }) => (
          <View style={estilos.item}>
            <Text style={estilos.itemTitulo}>{item.nome}</Text>
            {item.descricao ? <Text>{item.descricao}</Text> : null}
            <Text>{dinheiro(item.preco)}</Text>

            <View style={[estilos.linha, { marginTop: 8, marginBottom: 0, alignItems: 'center' }]}>
              <Text style={estilos.opcao} onPress={() => mudarQuantidade(item.id, -1)}>
                -
              </Text>
              <Text style={{ marginRight: 8 }}>{carrinho[item.id] || 0}</Text>
              <Text style={estilos.opcao} onPress={() => mudarQuantidade(item.id, 1)}>
                +
              </Text>
            </View>
          </View>
        )}
      />

      {itens.length > 0 ? (
        <TouchableOpacity
          style={[estilos.botao, { marginTop: 8 }]}
          onPress={() => navigation.navigate('FinalizarPedido', { itens })}
        >
          <Text style={estilos.textoBotao}>Ver pedido - {dinheiro(total)}</Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}
