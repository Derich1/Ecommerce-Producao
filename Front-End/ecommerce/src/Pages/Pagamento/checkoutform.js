import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import axios from "axios";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { clearCart } from "../../Redux/cartSlice";
const CheckoutForm = () => {
    const stripe = useStripe(); // Agora é seguro aqui
    const elements = useElements();
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();
    const packages = useSelector((state) => state.package.package);
    const cep = useSelector((state) => state.endereco.cep);
    const usuario = useSelector((state) => state.user.user);
    const freteSelecionado = useSelector((state) => state.frete.freteSelecionado);
    const produtos = useSelector((state) => state.venda.produtos);
    const [message, setMessage] = useState();
    const dispatch = useDispatch();
    const vendaId = useSelector((state) => state.venda.vendaId);
    const endereco = useSelector((state) => state.endereco);
    if (!packages)
        return;
    const paymentElementOptions = {
        layout: {
            type: 'accordion',
            defaultCollapsed: false,
            radios: false,
            spacedAccordionItems: true,
        }
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!stripe || !elements) {
            // Stripe.js has not yet loaded.
            // Make sure to disable form submission until Stripe.js has loaded.
            return;
        }
        setIsLoading(true);
        const { error: confirmError } = await stripe.confirmPayment({
            elements,
            confirmParams: {
                return_url: `${window.location.origin}/completion`,
            },
            redirect: 'if_required' // opcional, evita redirect automático
        });
        if (confirmError) {
            if (confirmError.type === 'card_error' ||
                confirmError.type === 'validation_error') {
                setMessage(confirmError.message);
            }
            else {
                setMessage('Ocorreu um erro inesperado.');
            }
            setIsLoading(false);
            return;
        }
        let status = "";
        const response = await axios.post(`/venda/processarPagamento`);
        status = response.data.status;
        if (endereco.cidade !== "Jundiaí") {
            const entregaRequest = {
                toPostalCode: cep,
                toName: usuario?.nome,
                toPhone: usuario?.telefone,
                toAddress: endereco.logradouro,
                toCity: endereco.cidade,
                toDocument: usuario?.numeroDocumento,
                toNumber: endereco.numero,
                toDistrict: endereco.bairro,
                toComplemento: endereco.complemento,
                receipt: true,
                ownHand: false,
                reverse: false,
                nonCommercial: false,
                insuranceValue: 1,
                service: freteSelecionado?.id,
                productName: produtos.map(p => p.nome),
                productQuantity: produtos.map(p => p.quantidade),
                productUnitaryValue: produtos.map(p => p.precoEmCentavos),
                volume: {
                    height: packages.height,
                    width: packages.width,
                    length: packages.length,
                    weight: packages.weight
                },
                vendaId: vendaId
            };
            await axios.post(`/venda/inserirFrete`, entregaRequest);
        }
        dispatch(clearCart());
        navigate(`/status/${status}`);
        setIsLoading(false);
    };
    return (_jsxs("form", { className: "text-center", onSubmit: handleSubmit, children: [_jsx(PaymentElement, { options: paymentElementOptions }), isLoading ?
                _jsx("div", { className: "animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" })
                :
                    _jsx("button", { type: "submit", disabled: !stripe, className: "pt-4 mt-4 w-full cursor-pointer md:w-auto px-8 py-3.5 text-lg font-semibold text-white bg-green-600 hover:bg-green-700 rounded-lg shadow-md transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50", children: "Pagar" }), message && _jsx("p", { className: "pt-4 text-red-600", children: message })] }));
};
export default CheckoutForm;
