import { Alert, Platform } from 'react-native';

// pergunta "tem certeza?" antes de excluir
// (no navegador o Alert com botoes nao funciona, entao usa o confirm)
export default function confirmar(mensagem, aoConfirmar) {
  if (Platform.OS === 'web') {
    if (window.confirm(mensagem)) aoConfirmar();
    return;
  }
  Alert.alert('Confirmar', mensagem, [
    { text: 'Cancelar', style: 'cancel' },
    { text: 'Sim', onPress: aoConfirmar },
  ]);
}
