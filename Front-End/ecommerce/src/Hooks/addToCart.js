/**
 * Verifica se é possível adicionar uma determinada quantidade de um produto ao carrinho.
 *
 * @param product - O objeto do produto que contém o estoque disponível.
 * @param currentQuantity - Quantidade que já está no carrinho (ou 0 se não houver).
 * @param additionalQuantity - Quantidade que se deseja adicionar (padrão é 1).
 * @returns {boolean} - true se o estoque for suficiente, false caso contrário.
 */
export const canAddToCart = (product, currentQuantity, additionalQuantity = 1) => {
    return product.estoque >= currentQuantity + additionalQuantity;
};
