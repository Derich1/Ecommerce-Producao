import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useParams } from "react-router-dom";
const StatusPage = () => {
    const { status } = useParams();
    const statusInfo = {
        approved: {
            title: "Pagamento Aprovado!",
            message: "Obrigado por sua compra! Seu pagamento foi aprovado com sucesso.",
            color: "text-green-600",
        },
        rejected: {
            title: "Pagamento Falhou!",
            message: "Ops! Algo deu errado e seu pagamento não foi aprovado. Tente novamente.",
            color: "text-red-600",
        },
        pending: {
            title: "Pagamento Pendente!",
            message: "Seu pagamento ainda está sendo processado. Aguarde a confirmação.",
            color: "text-yellow-600",
        },
    };
    const info = statusInfo[status] || statusInfo.pending;
    return (_jsxs("div", { className: "flex flex-col items-center justify-center h-screen bg-gray-100 text-center p-4", children: [_jsx("h1", { className: `text-3xl font-bold ${info.color}`, children: info.title }), _jsx("p", { className: "text-lg mt-2 text-gray-700", children: info.message }), _jsx("a", { href: "/", className: "mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600", children: "Voltar para o in\u00EDcio" })] }));
};
export default StatusPage;
