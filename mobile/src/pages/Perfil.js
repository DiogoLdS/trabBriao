import { View, Text, TouchableOpacity } from 'react-native';
import { useAuth } from '../context/AuthContext';
import estilos from '../estilos';

export default function Perfil({ navigation }) {
  const { usuario, sair } = useAuth();

  return (
    <View style={estilos.tela}>
      <Text style={estilos.titulo}>{usuario.nome}</Text>
      <Text>{usuario.email}</Text>
      <Text style={{ marginBottom: 24 }}>{usuario.isAdmin ? 'Administrador' : 'Cliente'}</Text>

      <TouchableOpacity style={estilos.botao} onPress={() => navigation.navigate('Enderecos')}>
        <Text style={estilos.textoBotao}>Meus enderecos</Text>
      </TouchableOpacity>

      <TouchableOpacity style={estilos.botaoPerigo} onPress={sair}>
        <Text style={estilos.textoBotao}>Sair</Text>
      </TouchableOpacity>
    </View>
  );
}
