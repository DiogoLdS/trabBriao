import { StyleSheet } from 'react-native';

// estilos usados em varias telas
export default StyleSheet.create({
  tela: {
    flex: 1,
    padding: 16,
    backgroundColor: '#fff',
  },
  titulo: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  label: {
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 4,
    padding: 8,
    marginBottom: 12,
  },
  botao: {
    backgroundColor: '#2c6e49',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
    marginBottom: 8,
  },
  botaoPerigo: {
    backgroundColor: '#b23a48',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
    marginBottom: 8,
  },
  textoBotao: {
    color: '#fff',
    fontWeight: 'bold',
  },
  item: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  itemTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  erro: {
    color: '#b23a48',
    marginBottom: 12,
  },
  sucesso: {
    color: '#2c6e49',
    marginBottom: 12,
  },
  link: {
    color: '#2c6e49',
    marginTop: 12,
    textAlign: 'center',
  },
  opcao: {
    borderWidth: 1,
    borderColor: '#999',
    borderRadius: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginRight: 8,
    marginBottom: 8,
  },
  opcaoSelecionada: {
    backgroundColor: '#2c6e49',
    borderColor: '#2c6e49',
  },
  linha: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12,
  },
});
