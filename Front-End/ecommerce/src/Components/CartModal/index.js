import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// 1. Importações adicionando Framer Motion
import { useEffect } from "react";
import { MdOutlineClose } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion"; // Importação do Framer Motion
import ReactDOM from "react-dom";
import { toast } from "react-toastify";
import { clearImmediatePurchase } from "../../Redux/vendaSlice";
import { useDispatch } from "react-redux";
const CartModal = ({ isCartOpen, onClose, cartItems, updateCartItem }) => {
    const handleClose = () => onClose();
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const handleComprarCarrinho = () => {
        handleClose();
        dispatch(clearImmediatePurchase());
        navigate("/compra");
    };
    const calculateTotal = () => {
        return cartItems.reduce((total, item) => {
            return total + (item.precoEmCentavos * item.quantidade) / 100;
        }, 0);
    };
    const handleIncreaseQuantity = (item) => {
        if (item.quantidade < item.estoque) {
            updateCartItem(item.id, item.quantidade + 1);
        }
        else {
            // Opcional: exibir uma mensagem para o usuário informando que não há mais estoque.
            toast.error(`O estoque atual do item é ${item.estoque}`);
        }
    };
    const handleDecreaseQuantity = (item) => {
        updateCartItem(item.id, item.quantidade - 1);
    };
    // Bloquear scroll da página quando o modal estiver aberto
    useEffect(() => {
        if (isCartOpen) {
            document.body.style.overflow = "hidden";
        }
        else {
            document.body.style.overflow = "auto";
        }
        return () => {
            document.body.style.overflow = "auto";
        };
    }, [isCartOpen]);
    const totalPrice = calculateTotal();
    // Usar ReactDOM.createPortal para renderizar fora da hierarquia normal
    return ReactDOM.createPortal(_jsx(AnimatePresence, { children: isCartOpen && (_jsxs(motion.div, { className: "fixed inset-0 z-[9999] flex" // Z-index extremamente alto
            , initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.3 }, onClick: handleClose, role: "dialog", "aria-modal": "true", children: [_jsx(motion.div, { className: "absolute inset-0 bg-black bg-opacity-50", initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }), _jsxs(motion.div, { className: "ml-auto bg-white w-full md:w-[70vw] lg:w-[50vw] xl:w-[35vw] h-full p-4 shadow-lg relative z-[10000] flex flex-col", initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" }, transition: { type: "tween", duration: 0.3 }, onClick: (e) => e.stopPropagation(), children: [_jsxs("div", { className: "flex-shrink-0", children: [_jsx("button", { className: "cursor-pointer absolute top-4 right-4 md:left-4 md:right-auto", onClick: handleClose, "aria-label": "Fechar carrinho", children: _jsx(MdOutlineClose, { size: 24 }) }), _jsx("h2", { className: "text-center text-xl md:text-2xl font-semibold mb-4 md:mb-6", children: "Seu Carrinho" })] }), _jsx("div", { className: "flex-1 overflow-y-auto pb-20", children: cartItems.length === 0 ? (_jsx("p", { children: "O carrinho est\u00E1 vazio." })) : (_jsx("ul", { className: "space-y-4 mb-8", children: cartItems.map((item) => (_jsxs("li", { className: "flex flex-col md:flex-row justify-between items-start md:items-center gap-2 p-3 bg-gray-50 rounded-lg", children: [_jsxs("div", { className: "flex-1", children: [_jsx("span", { className: "block font-medium text-base md:text-lg", children: item.nome }), _jsx("span", { className: "block text-sm md:text-base text-gray-600", children: new Intl.NumberFormat("pt-BR", {
                                                        style: "currency",
                                                        currency: "BRL",
                                                    }).format(item.precoEmCentavos / 100) })] }), _jsxs("div", { className: "flex items-center gap-2 bg-white rounded-lg p-1 shadow-sm w-full md:w-auto", children: [_jsx("button", { onClick: () => handleDecreaseQuantity(item), className: "px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50", children: "-" }), _jsx("span", { className: "min-w-[30px] text-center", children: item.quantidade }), _jsx("button", { onClick: () => handleIncreaseQuantity(item), className: "px-3 py-1 bg-gray-200 rounded hover:bg-gray-300", children: "+" })] })] }, item.id))) })) }), _jsxs("div", { className: "pt-4 border-t border-gray-200 mt-auto bg-white sticky bottom-0", children: [_jsxs("p", { className: "text-lg md:text-xl font-bold mb-4 text-center", children: ["Total:", " ", new Intl.NumberFormat("pt-BR", {
                                            style: "currency",
                                            currency: "BRL",
                                        }).format(totalPrice)] }), _jsx("button", { onClick: handleComprarCarrinho, className: "block cursor-pointer w-full bg-blue-500 hover:bg-blue-600 text-white text-center py-3 px-6 rounded-lg transition-colors text-sm md:text-base", children: "Finalizar Compra" })] })] })] })) }), document.body // Renderizar diretamente no body para evitar problemas de z-index
    );
};
export default CartModal;
