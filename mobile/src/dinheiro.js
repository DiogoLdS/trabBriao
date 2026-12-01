// 12.5 -> "R$ 12,50"
export default function dinheiro(valor) {
  return 'R$ ' + Number(valor).toFixed(2).replace('.', ',');
}
