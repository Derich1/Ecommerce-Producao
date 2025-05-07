import axios from "axios"


export async function postCredit(
    token: string,
    issuer_id: string,
    payment_method_id: string,
    totalComFrete: number,
    installments: number,
    description: string,
    email: string,
    identificationType: string,
    identificationNumber: string,
    selectedCardType: string,
    vendaId: string,
) {
    const body = {
        token,
        issuerId: issuer_id,
        paymentMethodId: payment_method_id,
        transactionAmount: Number(totalComFrete).toFixed(2),
        installments: Number(installments),
        description,
        payer: {
            email,
            identification: {
                type: identificationType,
                number: identificationNumber
            }
        },
        payment_type_id: selectedCardType,
        vendaId,
    }

    console.log("Dados enviados para o backend:", body);

    return await axios.post(`/venda/processarPagamento`, body, {
        headers: {
            "Content-Type": "application/json",
        },
    });    
}