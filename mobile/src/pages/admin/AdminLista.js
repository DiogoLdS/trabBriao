import { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import * as api from '../../services/api';
import confirmar from '../../confirmar';
import tabelas from './tabelas';
import estilos from '../../estilos';

export default function AdminLista({ navigation, route }) {
  const chave = route.params.tabela;
  const tabela = tabelas[chave];

  const [itens, setItens] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');

  useEffect(() => {
    navigation.setOptions({ title: tabela.titulo });
  }, []);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [])
  );

  async function carregar() {
    setErro('');
    try {
      setItens(await tabela.listar());
    } catch (e) {
      setErro(e.message);
    }
    setCarregando(false);
  }

  function excluir(item) {
    confirmar(`Excluir "${tabela.principal(item)}"?`, async () => {
      try {
        await tabela.excluir(item.id);
        carregar();
      } catch (e) {
        setErro(e.message);
      }
    });
  }

  // so existe para usuarios: alterna entre admin e comum
  async function alternarAdmin(item) {
    try {
      await api.alternarAdmin(item.id);
      carregar();
    } catch (e) {
      setErro(e.message);
    }
  }

  if (carregando) {
    return <ActivityIndicator style={{ marginTop: 32 }} size="large" />;
  }

  return (
    <View style={estilos.tela}>
      <TouchableOpacity
        style={estilos.botao}
        onPress={() => navigation.navigate('AdminForm', { tabela: chave })}
      >
        <Text style={estilos.textoBotao}>Adicionar</Text>
      </TouchableOpacity>

      {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

      <FlatList
        data={itens}
        keyExtractor={(item) => String(item.id)}
        ListEmptyComponent={<Text>Nenhum registro.</Text>}
        renderItem={({ item }) => (
          <View style={estilos.item}>
            <Text style={estilos.itemTitulo}>{tabela.principal(item)}</Text>
            <Text>{tabela.detalhe(item)}</Text>

            <View style={[estilos.linha, { marginTop: 8, marginBottom: 0 }]}>
              <Text
                style={estilos.opcao}
                onPress={() => navigation.navigate('AdminForm', { tabela: chave, item })}
              >
                Editar
              </Text>
              <Text style={estilos.opcao} onPress={() => excluir(item)}>
                Excluir
              </Text>
              {chave === 'usuarios' ? (
                <Text style={estilos.opcao} onPress={() => alternarAdmin(item)}>
                  {item.isAdmin ? 'Tirar admin' : 'Tornar admin'}
                </Text>
              ) : null}
            </View>
          </View>
        )}
      />
    </View>
  );
}
