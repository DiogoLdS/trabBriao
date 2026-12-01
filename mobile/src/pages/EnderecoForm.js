import { useEffect, useState } from 'react';
import { Text, TextInput, TouchableOpacity, ScrollView } from 'react-native';
import * as api from '../services/api';
import estilos from '../estilos';

// serve pra criar e pra editar: se veio um endereco nos params, e edicao
export default function EnderecoForm({ navigation, route }) {
  const editando = route.params?.endereco;

  const [rua, setRua] = useState(editando ? editando.rua : '');
  const [numero, setNumero] = useState(editando ? editando.numero : '');
  const [bairro, setBairro] = useState(editando ? editando.bairro : '');
  const [complemento, setComplemento] = useState(editando?.complemento || '');
  const [erro, setErro] = useState('');

  useEffect(() => {
    navigation.setOptions({ title: editando ? 'Editar endereco' : 'Novo endereco' });
  }, []);

  async function salvar() {
    setErro('');
    const dados = { rua, numero, bairro, complemento };
    try {
      if (editando) {
        await api.atualizarEndereco(editando.id, dados);
      } else {
        await api.criarEndereco(dados);
      }
      navigation.goBack();
    } catch (e) {
      setErro(e.message);
    }
  }

  return (
    <ScrollView style={estilos.tela}>
      <Text style={estilos.label}>Rua</Text>
      <TextInput style={estilos.input} value={rua} onChangeText={setRua} />

      <Text style={estilos.label}>Numero</Text>
      <TextInput style={estilos.input} value={numero} onChangeText={setNumero} />

      <Text style={estilos.label}>Bairro</Text>
      <TextInput style={estilos.input} value={bairro} onChangeText={setBairro} />

      <Text style={estilos.label}>Complemento</Text>
      <TextInput style={estilos.input} value={complemento} onChangeText={setComplemento} />

      {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

      <TouchableOpacity style={estilos.botao} onPress={salvar}>
        <Text style={estilos.textoBotao}>Salvar</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}
