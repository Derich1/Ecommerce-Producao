function calcularPrecos(product) {
    const valorReais = product.precoEmCentavos / 100;
    const pixDesconto = valorReais * 0.95;
    const parcela3x = valorReais / 3;
    const formatBRL = (valor) => new Intl.NumberFormat("pt-BR", {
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
export default calcularPrecos;
