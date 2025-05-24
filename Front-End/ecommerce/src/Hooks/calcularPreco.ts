type Produto = {
  precoEmCentavos: number;
};

type PrecosFormatados = {
  pixComDesconto: string;
  tresVezesSemJuros: string;
  valoresNumericos: {
    pixComDesconto: number;
    tresVezesSemJuros: number;
  };
};

function calcularPrecos(product: Produto): PrecosFormatados {
  const valorReais = product.precoEmCentavos / 100;
  const pixDesconto = valorReais * 0.95;
  const parcela3x = valorReais / 3;

  const formatBRL = (valor: number | bigint) =>
    new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(valor);

  return {
    pixComDesconto: formatBRL(pixDesconto),
    tresVezesSemJuros: formatBRL(parcela3x),
    valoresNumericos: {
      pixComDesconto: pixDesconto,
      tresVezesSemJuros: parcela3x,
    },
  };
}


export default calcularPrecos