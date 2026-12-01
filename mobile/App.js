import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import Rotas from './src/routes';

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <Rotas />
        <StatusBar style="dark" />
      </NavigationContainer>
    </AuthProvider>
  );
}
