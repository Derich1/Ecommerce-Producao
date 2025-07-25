import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { logout } from "../../Redux/userSlice";
import { toast } from "react-toastify";
import { format } from "date-fns";
import { useAuth } from "../../AuthContext";
import { useSelector } from "react-redux";
const Perfil = () => {
    const [activeTab, setActiveTab] = useState("perfil");
    const [error, setError] = useState(null);
    const [successMessage, setSuccessMessage] = useState(null);
    const [loading, setLoading] = useState(false);
    const [vendas, setVendas] = useState([]);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const email = useSelector((state) => state.user.user?.email);
    const nome = useSelector((state) => state.user.user?.nome);
    const dataNascimento = useSelector((state) => state.user.user?.datanascimento);
    const telefone = useSelector((state) => state.user.user?.telefone);
    const { token } = useAuth();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const PAGE_SIZE = 10;
    const formatId = (id) => {
        return parseInt(id.split("-")[0], 16);
    };
    const formatPhoneNumber = (phone) => {
        if (!phone)
            return "";
        const phoneNumber = phone.replace(/\D/g, "");
        return `(${phoneNumber.slice(0, 2)}) ${phoneNumber.slice(2, 7)}-${phoneNumber.slice(7, 11)}`;
    };
    const { user } = useAuth();
    const showMore = () => {
        if (hasMore)
            setPage((p) => p + 1);
    };
    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };
    const [formData, setFormData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
    });
    const handleDisconnect = () => {
        dispatch(logout());
        navigate("/login");
    };
    useEffect(() => {
        if (activeTab === "pedidos") {
            setVendas([]);
            setPage(0);
            setHasMore(true);
        }
    }, [activeTab]);
    // 2) Efecto único que escuta page E activeTab
    useEffect(() => {
        if (activeTab !== "pedidos")
            return;
        const load = async () => {
            setLoading(true);
            try {
                const { data } = await axios.get(`/venda/pedidos`, {
                    params: { email, page, size: PAGE_SIZE },
                });
                setVendas((prev) => [...prev, ...data.content]);
                setHasMore(data.content.length === PAGE_SIZE);
            }
            catch (err) {
                console.error(err);
            }
            finally {
                setLoading(false);
            }
        };
        load();
    }, [page, activeTab, email]);
    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        const { currentPassword, newPassword, confirmNewPassword } = formData;
        // Validação: nova senha e confirmação devem ser iguais
        if (newPassword !== confirmNewPassword) {
            setError("A nova senha e a confirmação devem ser iguais.");
            return;
        }
        // Validação: nova senha não pode ser igual à senha atual
        if (currentPassword === newPassword) {
            setError("A nova senha não pode ser a mesma que a senha atual.");
            return;
        }
        try {
            setLoading(true);
            const verifyResponse = await axios.post(`/cliente/verify-password`, { senhaAtual: currentPassword }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (!verifyResponse.data.valid) {
                setError("A senha atual está incorreta.");
                setLoading(false);
                return;
            }
            // Se a verificação passou, atualiza a senha do usuário.
            const response = await axios.post(`/cliente/change-password`, { senhaNova: newPassword }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            if (response.status === 200) {
                toast.success("Senha alterada com sucesso!");
                navigate("/");
            }
            else {
                setError("Erro ao alterar a senha. Tente novamente.");
            }
        }
        catch (err) {
            console.error(err);
            setError("Erro ao alterar a senha. Tente novamente.");
        }
        finally {
            setLoading(false);
        }
    };
    if (!user) {
        handleDisconnect();
    }
    return (_jsxs("div", { className: "flex flex-col md:flex-row min-h-screen bg-gray-100", children: [_jsx("div", { className: "sticky top-4 md:hidden h-0 z-40", children: _jsx("button", { className: "absolute left-4 top-4 md:hidden z-40 p-3 text-white bg-blue-600 rounded-lg shadow-lg hover:bg-blue-500 transition-all", onClick: () => setIsMenuOpen(!isMenuOpen), children: "\u2630" }) }), isMenuOpen && (_jsx("div", { className: "fixed inset-0 bg-black/50 md:hidden z-40", onClick: () => setIsMenuOpen(false) })), _jsxs("aside", { className: `fixed md:relative left-0 top-0 h-full w-64 md:mt-10 md:ml-5 md:max-w-60 rounded-lg transform transition-transform duration-200 ease-in-out bg-rose-200 shadow-lg text-black p-6 flex-1 z-50 ${isMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`, children: [_jsxs("div", { className: "flex justify-between items-center mb-6", children: [_jsx("h2", { className: "text-2xl font-bold", children: "Menu" }), _jsx("button", { className: "md:hidden p-2 hover:bg-blue-500 rounded-lg", onClick: () => setIsMenuOpen(false), children: "\u2715" })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("button", { className: `w-full text-left py-3 px-4 rounded-lg transition ${activeTab === "perfil"
                                    ? "bg-rose-100 text-rose-500 border-l-4 border-rose-500"
                                    : "bg-rose-200 text-black"}`, onClick: () => {
                                    setActiveTab("perfil");
                                    setIsMenuOpen(false);
                                }, children: "Perfil" }), _jsx("button", { className: `w-full text-left py-3 px-4 rounded-lg transition ${activeTab === "pedidos"
                                    ? "bg-rose-100 text-rose-500 border-l-4 border-rose-500"
                                    : "bg-rose-200 text-black"}`, onClick: () => {
                                    setActiveTab("pedidos");
                                    setIsMenuOpen(false);
                                }, children: "Meus Pedidos" }), _jsx("button", { className: `w-full text-left py-3 px-4 rounded-lg transition ${activeTab === "senha"
                                    ? "bg-rose-100 text-rose-500 border-l-4 border-rose-500"
                                    : "bg-rose-200 text-black"}`, onClick: () => {
                                    setActiveTab("senha");
                                    setIsMenuOpen(false);
                                }, children: "Alterar Senha" })] })] }), _jsxs("main", { className: "flex-1 p-4 md:p-10", children: [activeTab === "perfil" && (_jsxs("div", { className: "max-w-3xl mx-auto p-4 md:p-6 bg-white rounded-lg shadow-md", children: [_jsx("h1", { className: "text-2xl md:text-3xl font-bold text-center text-gray-800 mb-4 md:mb-6", children: "Dados do Perfil" }), _jsxs("div", { className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-600", children: "Nome" }), _jsx("p", { className: "mt-1 text-gray-800", children: nome })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-600", children: "E-mail" }), _jsx("p", { className: "mt-1 text-gray-800", children: email })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-600", children: "Telefone" }), _jsx("p", { className: "mt-1 text-gray-800", children: formatPhoneNumber(telefone) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-semibold text-gray-600", children: "Data de Nascimento" }), _jsx("p", { className: "mt-1 text-gray-800", children: dataNascimento })] }), _jsx("button", { onClick: handleDisconnect, className: "cursor-pointer mt-4 w-full bg-red-500 text-white py-2 rounded-lg hover:bg-red-600 transition", children: "Sair da conta" })] })] })), activeTab === "pedidos" && (_jsxs("div", { className: "max-w-3xl mx-auto p-4 md:p-6 bg-white rounded-lg shadow-md", children: [_jsx("h1", { className: "text-2xl md:text-3xl font-bold text-center text-gray-800 mb-4 md:mb-6", children: "Meus Pedidos" }), vendas.length > 0 ? (_jsx("ul", { className: "space-y-4", children: vendas.map((venda) => (_jsxs("li", { className: "border p-3 md:p-4 rounded-lg shadow-sm", children: [_jsxs("div", { className: "flex flex-col md:flex-row md:justify-between md:items-center mb-2", children: [_jsxs("h2", { className: "text-lg md:text-xl font-semibold text-gray-700", children: ["Pedido: ", formatId(venda.id)] }), _jsxs("p", { className: "text-sm text-gray-500 mt-1 md:mt-0", children: ["Data: ", format(venda.dataVenda, "dd/MM/yyyy")] })] }), _jsx("ul", { className: "space-y-2", children: venda.produtos.map((produto, idx) => (_jsxs("li", { className: "flex flex-col  md:flex-row items-start gap-4 p-2 border-b last:border-b-0", children: [_jsx("img", { src: produto.imagemUrl, alt: produto.nome, className: "w-12 h-12 md:w-16 md:h-16 object-cover rounded" }), _jsxs("div", { className: "flex-1", children: [_jsx("p", { className: "text-lg font-medium text-gray-800", children: produto.nome }), _jsxs("p", { className: "text-sm text-gray-600", children: ["Quantidade: ", produto.quantidade] }), _jsxs("span", { className: "text-sm text-gray-600", children: ["Pre\u00E7o:", " "] }), _jsx("span", { className: "text-sm text-gray-600", children: new Intl.NumberFormat("pt-BR", {
                                                                    style: "currency",
                                                                    currency: "BRL",
                                                                }).format(produto.precoUnitario) })] })] }, idx))) }), _jsxs("div", { className: "mt-4", children: [_jsxs("span", { className: "block text-sm text-gray-800", children: ["Total:", new Intl.NumberFormat("pt-BR", {
                                                            style: "currency",
                                                            currency: "BRL",
                                                        }).format(venda.total)] }), _jsxs("span", { className: "block text-sm text-gray-800", children: ["M\u00E9todo de pagamento: ", venda.metodoPagamento] }), _jsxs("span", { className: "block text-sm text-gray-800", children: ["Status: ", venda.statusPagamento] })] })] }, venda.id))) })) : (_jsx("p", { className: "text-center text-gray-600", children: "Nenhum pedido encontrado." })), loading ? (_jsx("div", { className: "text-center py-12", children: _jsx("div", { className: "animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto" }) })) : (hasMore && (_jsx("div", { className: "text-center mt-4", children: _jsx("button", { onClick: showMore, className: "w-full md:w-auto cursor-pointer px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-700", children: "Mostrar mais" }) }))), !hasMore && (_jsx("p", { className: "text-center text-gray-600 mt-4", children: "N\u00E3o h\u00E1 mais pedidos." }))] })), activeTab === "senha" && (_jsxs("div", { className: "max-w-3xl mx-auto p-4 md:p-6 bg-white rounded-lg shadow-md", children: [_jsx("h1", { className: "text-2xl md:text-3xl font-bold text-center text-gray-800 mb-4 md:mb-6", children: "Alterar Senha" }), _jsxs("form", { onSubmit: handlePasswordChange, className: "max-w-md mx-auto p-4", children: [_jsx("h2", { className: "text-2xl font-bold mb-4", children: "Alterar Senha" }), error && _jsx("div", { className: "text-red-500 mb-4", children: error }), successMessage && (_jsx("div", { className: "text-green-500 mb-4", children: successMessage })), _jsxs("div", { className: "mb-4", children: [_jsx("label", { className: "block text-gray-700", children: "Senha Atual" }), _jsx("input", { type: "password", name: "currentPassword", value: formData.currentPassword, onChange: handleInputChange, className: "w-full border px-3 py-2 rounded", required: true })] }), _jsxs("div", { className: "mb-4", children: [_jsx("label", { className: "block text-gray-700", children: "Nova Senha" }), _jsx("input", { type: "password", name: "newPassword", value: formData.newPassword, onChange: handleInputChange, className: "w-full border px-3 py-2 rounded", required: true })] }), _jsxs("div", { className: "mb-4", children: [_jsx("label", { className: "block text-gray-700", children: "Confirme a Nova Senha" }), _jsx("input", { type: "password", name: "confirmNewPassword", value: formData.confirmNewPassword, onChange: handleInputChange, className: "w-full border px-3 py-2 rounded", required: true })] }), _jsx("button", { type: "submit", disabled: loading, className: "w-full cursor-pointer bg-blue-500 text-white py-2 rounded hover:bg-blue-600 transition-colors", children: loading ? "Alterando..." : "Alterar Senha" })] })] }))] })] }));
};
export default Perfil;
