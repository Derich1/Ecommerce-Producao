import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import axios from "axios";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { applyFilters, setProducts, updateSelectedCategory } from "../../Redux/productSlice";
import { IoFilter } from "react-icons/io5";
import calcularPrecos from "../../Hooks/calcularPreco";
import ProductCarousel from "../../Components/ProductCarousel";
import PromotionCarousel from "../../Components/PromotionCarousel";
import img1 from '../../Assets/36324708-ai-gerado-cenario-do-uma-tigre-caminhando-dentro-a-floresta-foto.jpg';
import img2 from '../../Assets/IMAGE1.webp';
import img3 from '../../Assets/MainBefore.jpg';
export default function Home() {
    const dispatch = useDispatch();
    const products = useSelector((state) => state.products.filteredProducts);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const categorias = ["Todos", "Perfume", "Colônia", "Refil", "Sabonete", "Body Splash", "Sabonete Líquido", "Refil", "Creme", "Hidratante"];
    const selectedCategory = useSelector((state) => state.products.selectedCategory);
    const images = [img1, img2, img3];
    useEffect(() => {
        dispatch(applyFilters()); // Garante que os filtros são aplicados ao carregar
    }, [dispatch]);
    const fetchProducts = async () => {
        try {
            const response = await axios.get(`/produto`);
            dispatch(setProducts(response.data));
            setLoading(false);
        }
        catch (err) {
            setError(err.message || "Erro ao buscar produtos");
            setLoading(false);
        }
    };
    // useEffect para carregar os produtos ao montar o componente
    useEffect(() => {
        fetchProducts();
    }, []);
    // Exibição do componente
    if (loading) {
        return (_jsx("div", { className: "text-center py-12", children: _jsx("div", { className: "animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto" }) }));
    }
    if (error)
        return _jsxs("p", { children: ["Erro: ", error] });
    return (_jsxs("main", { className: "relative", children: [_jsx("div", { className: "w-full mt-5 h-[300px] sm:h-[350px] md:h-[400px] lg:h-[450px]", children: _jsx(PromotionCarousel, { images: images }) }), _jsxs("div", { className: "flex relative", children: [_jsx("div", { className: "sticky top-5 mt-2 left-2 h-0 z-40", children: _jsx("button", { onClick: () => setIsMenuOpen(!isMenuOpen), className: "md:hidden absolute p-2 bg-blue-500 text-white rounded-lg shadow-lg", children: _jsx(IoFilter, { className: "text-2xl" }) }) }), isMenuOpen && (_jsx("div", { onClick: () => setIsMenuOpen(false), className: "fixed inset-0 bg-black/50 md:hidden z-30" })), _jsxs("div", { className: `fixed md:relative md:w-30 md:top-5 lg:w-40 left-0 top-10 h-full bg-white shadow-lg md:shadow-none transform transition-transform duration-300 z-50 p-4 ${isMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`, children: [_jsxs("h3", { className: "flex items-center gap-2 text-lg font-semibold mb-4", children: [_jsx(IoFilter, {}), " Filtrar"] }), _jsx("ul", { className: "space-y-2", children: categorias.map((category) => (_jsx("li", { className: `cursor-pointer block w-fit hover:underline p-0 m-2 ${selectedCategory === category
                                        && "underline"}`, onClick: () => {
                                        dispatch(updateSelectedCategory(category));
                                        dispatch(applyFilters());
                                        setIsMenuOpen(false);
                                    }, children: category }, category))) })] }), _jsx("div", { className: "flex-1 p-4 md:ml-0 md:p-6", children: _jsx("div", { className: "max-w-screen-2xl mx-auto", children: products.length === 0 ? (_jsx("p", { className: "text-center text-xl font-semibold text-red-500", children: "Nenhum produto encontrado." })) : (_jsx("div", { className: "w-full mx-auto px-4 sm:px-6 lg:px-0", children: _jsx("ul", { className: "grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] md:grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-5 justify-items-center w-full", children: products.map((product) => {
                                        const now = new Date();
                                        const promoStart = product.promotionStart ? new Date(product.promotionStart) : null;
                                        const promoEnd = product.promotionEnd ? new Date(product.promotionEnd) : null;
                                        const isPromoActive = promoStart && promoEnd
                                            ? now >= promoStart && now <= promoEnd
                                            : false;
                                        // Cálculo da porcentagem de desconto
                                        const discountPercentage = isPromoActive && product.promotionalPrice
                                            ? Math.round(((product.precoEmCentavos - product.promotionalPrice) / product.precoEmCentavos) * 100)
                                            : null;
                                        const { pixComDesconto, tresVezesSemJuros } = calcularPrecos(isPromoActive && product.promotionalPrice
                                            ? { precoEmCentavos: product.promotionalPrice }
                                            : { precoEmCentavos: product.precoEmCentavos });
                                        return (_jsx("li", { className: "w-full pb-2 border border-gray-200 rounded-lg overflow-hidden bg-white hover:shadow-lg transition-all duration-300 relative", children: _jsxs(Link, { to: `/produto/${product.id}`, className: "block relative", children: [_jsxs("div", { className: "relative h-60 p-3 w-full", children: [_jsx(ProductCarousel, { images: product.imagemUrl }), discountPercentage && (_jsxs("div", { className: "absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded", children: ["-", discountPercentage, "%"] }))] }), _jsx("h3", { className: "text-lg font-semibold text-center mb-2 line-clamp-3 p-1", children: product.nome }), product.estoque > 0 ? (_jsx("div", { className: "text-center", children: isPromoActive && product.promotionalPrice ? (_jsxs("div", { className: "flex flex-col items-center", children: [_jsx("span", { className: "text-gray-500 line-through text-sm", children: new Intl.NumberFormat("pt-BR", {
                                                                        style: "currency",
                                                                        currency: "BRL",
                                                                    }).format(product.precoEmCentavos / 100) }), _jsx("span", { className: "text-xl font-bold text-red-600", children: new Intl.NumberFormat("pt-BR", {
                                                                        style: "currency",
                                                                        currency: "BRL",
                                                                    }).format(product.promotionalPrice / 100) })] })) : (_jsxs(_Fragment, { children: [_jsxs("p", { className: "text-xl font-bold text-rose-300", children: [pixComDesconto, " no pix"] }), _jsx("p", { className: "text-sm text-rose-300", children: "5% de desconto" }), _jsxs("p", { className: "text-base font-bold text-gray-800", children: ["at\u00E9 3x de ", tresVezesSemJuros, " sem juros"] })] })) })) : (_jsx("p", { className: "text-center text-red-600 text-xl font-bold", children: "Esgotado" }))] }) }, product.id));
                                    }) }) })) }) })] })] }));
}
