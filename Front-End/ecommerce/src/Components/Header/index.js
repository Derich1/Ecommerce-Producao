import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { FaSearch } from "react-icons/fa";
import { CgProfile } from "react-icons/cg";
import { MdOutlineFavoriteBorder, MdOutlineShoppingBag } from "react-icons/md";
import Brand from "../../Assets/logo-tia.jpeg";
import { Link, useMatch, useParams } from "react-router-dom";
import CartModal from "../CartModal";
import { useDispatch, useSelector } from "react-redux";
import { useState } from "react";
import { updateCartItemAction } from "../../Redux/cartSlice";
import { useAuth } from "../../Hooks/useAuth";
import { applyFilters, updateSearchQuery } from "../../Redux/productSlice";
import Dropdown from "../Dropdown";
const Header = () => {
    const cartItems = useSelector((state) => state.cart.items);
    const dispatch = useDispatch();
    const [isCartOpen, setIsCartOpen] = useState(false);
    const isAuthenticated = useAuth();
    const searchQuery = useSelector((state) => state.products.searchQuery);
    const produtos = useSelector((state) => state.products.allProducts);
    const matchProduto = useMatch("/produto/:id");
    const matchDescritivo = useMatch("/descricaoProduto/:id");
    const { id } = useParams();
    const updateCartItem = (id, newQuantity) => {
        dispatch(updateCartItemAction({ id, newQuantity }));
    };
    const handleSearchChange = (e) => {
        dispatch(updateSearchQuery(e.target.value));
        dispatch(applyFilters()); // Aplica os filtros imediatamente
    };
    return (_jsxs("header", { className: "bg-white shadow-md pt-4", children: [_jsxs("div", { className: "container mx-auto flex justify-between items-center px-4", children: [_jsx(Link, { to: "/", children: _jsx("img", { src: Brand, alt: "logo da loja", className: "w-60 h-auto" }) }), _jsxs("div", { className: "relative flex items-center w-dvw ", children: [_jsx("input", { type: "text", id: "modern-input", placeholder: "Pesquisar...", value: searchQuery, onChange: handleSearchChange, className: "w-full border-b-2 border-gray-300 focus:outline-none focus:border-blue-500 ml-4 pr-12 py-2 text-lg rounded-md" }), _jsx("button", { className: "absolute cursor-pointer right-4 top-1/2 transform -translate-y-1/2 text-gray-600", children: _jsx(FaSearch, { size: 18 }) })] }), _jsxs("div", { className: "ml-2 flex items-center space-x-2", children: [_jsx(Link, { to: isAuthenticated ? "/perfil" : "/login", className: "icon text-gray-700 hover:text-blue-500", children: _jsx(CgProfile, { className: "text-[1.5rem] md:text-[2rem]" }) }), _jsx(Link, { to: "/favoritos", className: "icon text-gray-700 hover:text-blue-500", children: _jsx(MdOutlineFavoriteBorder, { className: "text-[1.5rem] md:text-[2rem]" }) }), _jsx(Link, { to: "#", className: "icon text-gray-700 hover:text-blue-500", children: _jsx(MdOutlineShoppingBag, { className: "text-[1.5rem] md:text-[2rem]", onClick: () => setIsCartOpen(true) }) })] })] }), _jsxs("nav", { className: "bg-rose-200 mt-4", children: [matchProduto && (_jsx("div", { className: "flex justify-center w-full gap-4 flex-wrap p-4", children: _jsx(Link, { to: `/descricaoProduto/${id}`, className: "text-white", children: "Descri\u00E7\u00E3o do produto" }) })), matchDescritivo && (_jsx("div", { className: "flex justify-center w-full gap-4 flex-wrap p-4", children: _jsx(Link, { to: `/produto/${id}`, className: "text-white", children: "Voltar para p\u00E1gina do produto" }) })), !matchProduto && !matchDescritivo && _jsx(Dropdown, { produtos: produtos })] }), _jsx(CartModal, { isCartOpen: isCartOpen, onClose: () => setIsCartOpen(false), cartItems: cartItems, updateCartItem: updateCartItem })] }));
};
export default Header;
