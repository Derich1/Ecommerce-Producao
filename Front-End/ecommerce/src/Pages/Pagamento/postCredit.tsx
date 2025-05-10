import axios from "axios"

export interface Item {
    id: string,
    title: string,
    description: string,
    quantity: number,
    unitaryValue: number
}

export async function postCredit(
    token: string,
    issuer_id: string,
    payment_method_id: string,
    totalComFrete: number,
    installments: number,
    description: string,
    firstName: string,
    lastName: string,
    email: string,
    identificationType: string,
    identificationNumber: string,
    selectedCardType: string,
    vendaId: string,
    deviceId: string,
    items: Item[] 
) {
    const body = {
        token,
        issuerId: issuer_id,
        paymentMethodId: payment_method_id,
        transactionAmount: Number(totalComFrete).toFixed(2),
        installments: Number(installments),
        description,
        payer: {
            firstName,
            lastName,
            email,
            identification: {
                type: identificationType,
                number: identificationNumber
            }
        },
        payment_type_id: selectedCardType,
        vendaId,
        deviceId,
        items
    }

    console.log("Dados enviados para o backend:", body);

    return await axios.post(`/venda/processarPagamento`, body, {
        headers: {
            "Content-Type": "application/json",
        },
    });    
}