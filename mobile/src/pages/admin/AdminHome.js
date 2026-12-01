import { View, Text, TouchableOpacity } from 'react-native';
import tabelas from './tabelas';
import estilos from '../../estilos';

export default function AdminHome({ navigation }) {
  return (
    <View style={estilos.tela}>
      <Text style={estilos.titulo}>Painel administrativo</Text>

      {Object.keys(tabelas).map((chave) => (
        <TouchableOpacity
          key={chave}
          style={estilos.botao}
          onPress={() => navigation.navigate('AdminLista', { tabela: chave })}
        >
          <Text style={estilos.textoBotao}>{tabelas[chave].titulo}</Text>
        </TouchableOpacity>
      ))}

      {/* pedidos e itens: o admin abre o pedido e la muda status, itens ou exclui */}
      <TouchableOpacity style={estilos.botao} onPress={() => navigation.navigate('TodosPedidos')}>
        <Text style={estilos.textoBotao}>Pedidos</Text>
      </TouchableOpacity>
      <Text style={{ marginTop: 8 }}>
        Para criar um pedido para um cliente, monte o pedido no Cardapio e escolha o endereco dele.
      </Text>
    </View>
  );
}
