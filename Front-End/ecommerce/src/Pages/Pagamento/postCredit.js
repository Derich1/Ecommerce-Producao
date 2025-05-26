import axios from "axios";
export async function postCredit(token, issuer_id, paymentMethodId, totalComFrete, installments, description, firstName, lastName, email, identificationType, identificationNumber, selectedCardType, vendaId, deviceId, items) {
    const body = {
        token,
        issuerId: issuer_id,
        paymentMethodId,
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
    };
    console.log("Dados enviados para o backend:", body);
    return await axios.post(`/venda/processarPagamento`, body, {
        headers: {
            "Content-Type": "application/json",
        },
    });
}
