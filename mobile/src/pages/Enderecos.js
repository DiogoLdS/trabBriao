import { useCallback, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as api from '../services/api';
import confirmar from '../confirmar';
import estilos from '../estilos';

export default function Enderecos({ navigation }) {
  const [enderecos, setEnderecos] = useState([]);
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
      setEnderecos(await api.listarMeusEnderecos());
    } catch (e) {
      setErro(e.message);
    }
    setCarregando(false);
  }

  function excluir(endereco) {
    confirmar('Excluir este endereco?', async () => {
      try {
        await api.excluirEndereco(endereco.id);
        carregar();
      } catch (e) {
        setErro(e.message);
      }
    });
  }

  if (carregando) {
    return <ActivityIndicator style={{ marginTop: 32 }} size="large" />;
  }

  return (
    <View style={estilos.tela}>
      <TouchableOpacity style={estilos.botao} onPress={() => navigation.navigate('EnderecoForm')}>
        <Text style={estilos.textoBotao}>Novo endereco</Text>
      </TouchableOpacity>

      {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

      <FlatList
        data={enderecos}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<Text>Nenhum endereco cadastrado.</Text>}
        renderItem={({ item }) => (
          <View style={estilos.item}>
            <Text style={estilos.itemTitulo}>
              {item.rua}, {item.numero}
            </Text>
            <Text>
              {item.bairro}
              {item.complemento ? ` - ${item.complemento}` : ''}
            </Text>
            <View style={[estilos.linha, { marginTop: 8, marginBottom: 0 }]}>
              <Text style={estilos.opcao} onPress={() => navigation.navigate('EnderecoForm', { endereco: item })}>
                Editar
              </Text>
              <Text style={estilos.opcao} onPress={() => excluir(item)}>
                Excluir
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}
