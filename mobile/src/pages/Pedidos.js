import { useCallback, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as api from '../services/api';
import dinheiro from '../dinheiro';
import estilos from '../estilos';

// a mesma tela serve pra aba "Meus pedidos" e pra lista de todos os pedidos do admin
export default function Pedidos({ navigation, route }) {
  const todos = route.name === 'TodosPedidos';
  const [pedidos, setPedidos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  );

  async function carregar() {
    setErro('');
    try {
      setPedidos(todos ? await api.listarTodosPedidos() : await api.listarMeusPedidos());
    } catch (e) {
      setErro(e.message);
    }
    setCarregando(false);
  }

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

      <FlatList
        data={pedidos}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<Text>Nenhum pedido ainda.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity style={estilos.item} onPress={() => navigation.navigate('PedidoDetalhe', { id: item.id })}>
            <Text style={estilos.itemTitulo}>
              Pedido #{item.id} - {item.status}
            </Text>
            <Text>{new Date(item.createdAt).toLocaleString('pt-BR')}</Text>
            <Text>
              {item.itens.length} item(ns) - {dinheiro(item.total)}
            </Text>
            {todos ? <Text>Cliente: {item.usuario.nome}</Text> : null}
          </TouchableOpacity>
        )}
      />
    </View>
  );
}
