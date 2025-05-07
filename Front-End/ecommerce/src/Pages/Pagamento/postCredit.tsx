import axios from "axios"

interface Payer {
    email: string;
    identification: {
      type: string;
      number: string;
    };
}

export async function postCredit(
    token: string,
    issuer_id: string,
    payment_method_id: string,
    totalComFrete: number,
    installments: number,
    description: string,
    payer: Payer,
    vendaId: string,
) {
    const body = {
        token,
        issuerId: issuer_id,
        paymentMethodId: payment_method_id,
        transactionAmount: Number(totalComFrete).toFixed(2),
        installments: Number(installments),
        description,
        payer,
        vendaId,
    }

    console.log("Dados enviados para o backend:", body);

    return await axios.post(`/venda/processarPagamento`, body, {
        headers: {
            "Content-Type": "application/json",
        },
    });    
}