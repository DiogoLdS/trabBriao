import { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import tabelas from './tabelas';
import estilos from '../../estilos';

// formulario de criar/editar de qualquer tabela do admin
export default function AdminForm({ navigation, route }) {
  const tabela = tabelas[route.params.tabela];
  const item = route.params.item;

  // na edicao nao mostra os campos marcados com soCriar
  const campos = tabela.campos.filter((campo) => !(item && campo.soCriar));

  // monta o estado inicial com os valores do item (ou vazio se for novo)
  const inicial = {};
  campos.forEach((campo) => {
    if (campo.simNao) {
      inicial[campo.nome] = item ? item[campo.nome] : true;
    } else if (campo.opcoes) {
      inicial[campo.nome] = item ? item[campo.nome] : null;
    } else {
      const valor = item && !campo.senha ? item[campo.nome] : '';
      inicial[campo.nome] = valor === null || valor === undefined ? '' : String(valor);
    }
  });

  const [valores, setValores] = useState(inicial);
  const [opcoes, setOpcoes] = useState({}); // { categoriaId: [...], usuarioId: [...] }
  const [erro, setErro] = useState('');

  useEffect(() => {
    navigation.setOptions({ title: item ? `Editar - ${tabela.titulo}` : `Novo - ${tabela.titulo}` });
    carregarOpcoes();
  }, []);

  // busca na API as listas dos campos de opcoes (ex: categorias de um produto)
  async function carregarOpcoes() {
    try {
      const novas = {};
      for (const campo of campos) {
        if (campo.opcoes) novas[campo.nome] = await campo.opcoes();
      }
      setOpcoes(novas);
    } catch (e) {
      setErro(e.message);
    }
  }

  function mudar(nome, valor) {
    setValores((atual) => ({ ...atual, [nome]: valor }));
  }

  async function salvar() {
    setErro('');
    try {
      if (item) {
        await tabela.atualizar(item.id, valores);
      } else {
        await tabela.criar(valores);
      }
      navigation.goBack();
    } catch (e) {
      setErro(e.message);
    }
  }

  function renderCampo(campo) {
    if (campo.simNao) {
      return (
        <View style={estilos.linha}>
          <Text
            style={[estilos.opcao, valores[campo.nome] === true && estilos.opcaoSelecionada]}
            onPress={() => mudar(campo.nome, true)}
          >
            Sim
          </Text>
          <Text
            style={[estilos.opcao, valores[campo.nome] === false && estilos.opcaoSelecionada]}
            onPress={() => mudar(campo.nome, false)}
          >
            Nao
          </Text>
        </View>
      );
    }

    if (campo.opcoes) {
      const lista = opcoes[campo.nome] || [];
      return (
        <View style={estilos.linha}>
          {lista.map((op) => (
            <Text
              key={op.id}
              style={[estilos.opcao, valores[campo.nome] === op.id && estilos.opcaoSelecionada]}
              onPress={() => mudar(campo.nome, op.id)}
            >
              {campo.textoOpcao(op)}
            </Text>
          ))}
        </View>
      );
    }

    return (
      <TextInput
        style={estilos.input}
        value={valores[campo.nome]}
        onChangeText={(texto) => mudar(campo.nome, texto)}
        secureTextEntry={campo.senha}
        keyboardType={campo.numero ? 'numeric' : 'default'}
        autoCapitalize={campo.nome === 'email' ? 'none' : 'sentences'}
      />
    );
  }

  return (
    <ScrollView style={estilos.tela}>
      {campos.map((campo) => (
        <View key={campo.nome}>
          <Text style={estilos.label}>{campo.label}</Text>
          {renderCampo(campo)}
        </View>
      ))}

      {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

      <TouchableOpacity style={[estilos.botao, { marginBottom: 32 }]} onPress={salvar}>
        <Text style={estilos.textoBotao}>Salvar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
