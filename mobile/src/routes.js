import { ActivityIndicator } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from './context/AuthContext';

import Login from './pages/Login';
import Cadastro from './pages/Cadastro';
import Cardapio from './pages/Cardapio';
import FinalizarPedido from './pages/FinalizarPedido';
import Pedidos from './pages/Pedidos';
import PedidoDetalhe from './pages/PedidoDetalhe';
import Enderecos from './pages/Enderecos';
import EnderecoForm from './pages/EnderecoForm';
import Perfil from './pages/Perfil';
import AdminHome from './pages/admin/AdminHome';
import AdminLista from './pages/admin/AdminLista';
import AdminForm from './pages/admin/AdminForm';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function Abas() {
  const { usuario } = useAuth();

  return (
    <Tab.Navigator screenOptions={{ tabBarIcon: () => null }}>
      <Tab.Screen name="Cardapio" component={Cardapio} options={{ title: 'Cardapio' }} />
      <Tab.Screen name="Pedidos" component={Pedidos} options={{ title: 'Meus pedidos' }} />
      {/* aba de admin so aparece pra quem tem isAdmin */}
      {usuario.isAdmin ? <Tab.Screen name="Admin" component={AdminHome} /> : null}
      <Tab.Screen name="Perfil" component={Perfil} />
    </Tab.Navigator>
  );
}

export default function Rotas() {
  const { usuario, carregando } = useAuth();

  if (carregando) {
    return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  }

  // sem usuario logado so da pra ver login e cadastro (rotas privadas ficam escondidas)
  if (!usuario) {
    return (
      <Stack.Navigator>
        <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
        <Stack.Screen name="Cadastro" component={Cadastro} />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerBackTitle: 'Voltar' }}>
      <Stack.Screen name="Abas" component={Abas} options={{ headerShown: false }} />
      <Stack.Screen name="FinalizarPedido" component={FinalizarPedido} options={{ title: 'Finalizar pedido' }} />
      <Stack.Screen name="PedidoDetalhe" component={PedidoDetalhe} options={{ title: 'Pedido' }} />
      <Stack.Screen name="Enderecos" component={Enderecos} options={{ title: 'Meus enderecos' }} />
      <Stack.Screen name="EnderecoForm" component={EnderecoForm} />
      {usuario.isAdmin ? (
        <>
          <Stack.Screen name="TodosPedidos" component={Pedidos} options={{ title: 'Todos os pedidos' }} />
          <Stack.Screen name="AdminLista" component={AdminLista} />
          <Stack.Screen name="AdminForm" component={AdminForm} />
        </>
      ) : null}
    </Stack.Navigator>
  );
}
