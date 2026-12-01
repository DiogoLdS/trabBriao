import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useAuth } from '../context/AuthContext';
import estilos from '../estilos';

export default function Cadastro() {
  const { cadastrar } = useAuth();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function fazerCadastro() {
    setErro('');
    setEnviando(true);
    try {
      await cadastrar(nome, email, senha);
    } catch (e) {
      setErro(e.message);
      setEnviando(false);
    }
  }

  return (
    <View style={estilos.tela}>
      <Text style={estilos.label}>Nome</Text>
      <TextInput style={estilos.input} value={nome} onChangeText={setNome} />

      <Text style={estilos.label}>Email</Text>
      <TextInput
        style={estilos.input}
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <Text style={estilos.label}>Senha (minimo 6 caracteres)</Text>
      <TextInput style={estilos.input} value={senha} onChangeText={setSenha} secureTextEntry />

      {erro ? <Text style={estilos.erro}>{erro}</Text> : null}

      <TouchableOpacity style={estilos.botao} onPress={fazerCadastro} disabled={enviando}>
        {enviando ? <ActivityIndicator color="#fff" /> : <Text style={estilos.textoBotao}>Cadastrar</Text>}
      </TouchableOpacity>
    </View>
  );
}
