import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addItemToCart } from "../../Redux/cartSlice";
import { MdOutlineFavoriteBorder, MdFavorite } from "react-icons/md";
import { jwtDecode } from "jwt-decode";
import { useSelector } from "react-redux";
import { canAddToCart } from "../../Hooks/addToCart";
import { useHandleBuyNow } from "../../Hooks/buyNow";
import { toast } from "react-toastify";
export default function Produto() {
    const { id } = useParams(); // Obtém o id do produto a partir da URL
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const user = useSelector((state) => state.user);
    const currentQuantity = useSelector((state) => state.cart.items.find((p) => p.id === id)?.quantidade);
    const handleBuyNow = useHandleBuyNow();
    const [favoritos, setFavoritos] = useState(() => {
        const storedFavoritos = localStorage.getItem("favoritos");
        return storedFavoritos ? JSON.parse(storedFavoritos) : [];
    });
    const token = localStorage.getItem("token");
    let email = "";
    if (token) {
        const decoded = jwtDecode(token);
        email = decoded.sub; // o campo de email está no .sub do token
    }
    // Estado para armazenar o produto
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    // non-null assertion, dizendo para typescript que tem certeza de que não é null.
    const [selectedImage, setSelectedImage] = useState("");
    const imageRef = useRef(null);
    const handleMouseMove = (e) => {
        const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - left) / width) * 100;
        const y = ((e.clientY - top) / height) * 100;
        if (imageRef.current) {
            imageRef.current.style.transformOrigin = `${x}% ${y}%`;
        }
    };
    const handleMouseLeave = () => {
        if (imageRef.current) {
            imageRef.current.style.transformOrigin = "center center";
        }
    };
    const fetchProduct = async () => {
        try {
            const response = await axios.get(`/produto/${id}`);
            setProduct(response.data);
            console.log(response.data);
            setLoading(false);
        }
        catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };
    // Função para adicionar/remover dos favoritos
    const handleAddFavorite = async (product) => {
        if (!token)
            return;
        try {
            if (product.isFavorited) {
                await axios.delete(`/cliente/favoritos`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    data: { email, produtoId: product.id },
                });
            }
            else {
                await axios.post(`/cliente/favoritos`, { email, produtoId: product.id }, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
            }
            // Atualiza a lista de favoritos e o estado do produto
            const updatedFavoritos = favoritos.map((p) => p.id === product.id ? { ...p, isFavorited: !p.isFavorited } : p);
            // Se o produto não estiver nos favoritos, adiciona ele
            if (!updatedFavoritos.some((p) => p.id === product.id)) {
                updatedFavoritos.push({ ...product, isFavorited: true });
            }
            setFavoritos(updatedFavoritos);
            localStorage.setItem("favoritos", JSON.stringify(updatedFavoritos));
        }
        catch (err) {
            console.error("Erro ao alterar favorito:", err);
        }
    };
    useEffect(() => {
        fetchProduct();
    }, [id]);
    useEffect(() => {
        if (product?.imagemUrl?.length) {
            setSelectedImage(product.imagemUrl[0]);
        }
    }, [product]);
    // Exibição do componente
    if (loading) {
        return (_jsx("div", { className: "text-center py-12", children: _jsx("div", { className: "animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto" }) }));
    }
    if (error)
        return _jsxs("p", { children: ["Erro: ", error] });
    if (!product)
        return _jsx("p", { children: "Produto n\u00E3o encontrado." });
    const handleAddToCart = (product) => {
        if (!user.user) {
            alert("Conecte-se a uma conta para adicionar item ao carrinho");
            navigate("/login");
            return;
        }
        const quantity = currentQuantity || 0;
        if (canAddToCart(product, quantity)) {
            dispatch(addItemToCart({
                id: product.id,
                nome: product.nome,
                precoEmCentavos: product.precoEmCentavos,
                quantidade: 1,
                imagemUrl: product.imagemUrl,
                weight: product.weight,
                estoque: product.estoque,
                width: product.width,
                height: product.height,
                length: product.length,
                descricao: product.descricao,
            }));
            toast.success("Produto adicionado ao carrinho");
        }
        else {
            toast.error("Estoque insuficiente para adicionar este item.");
        }
    };
    // Verifica se o produto está favoritado
    const isFavorited = favoritos.some((p) => p.id === product.id && p.isFavorited);
    return (_jsxs("div", { className: "flex flex-col min-h-4/5", children: [_jsx("div", { className: "flex-grow max-w-4xl mx-auto p-4 w-full", children: _jsxs("div", { className: "flex flex-col lg:flex-row gap-8 lg:gap-12", children: [_jsxs("div", { className: "w-full lg:w-1/2 flex gap-4", children: [_jsx("div", { className: "flex flex-col space-y-2", children: product.imagemUrl.map((url, idx) => (_jsx("img", { src: url, alt: `Thumbnail ${idx + 1}`, onClick: () => setSelectedImage(url), className: `w-20 h-20 object-cover cursor-pointer rounded-md border-2 transition-colors duration-200 ${selectedImage === url
                                            ? "border-blue-500"
                                            : "border-gray-200 hover:border-gray-400"}
                  ` }, idx))) }), _jsx("div", { className: "flex-1 overflow-hidden rounded-lg", onMouseMove: handleMouseMove, onMouseLeave: handleMouseLeave, children: selectedImage && (_jsx("img", { ref: imageRef, src: selectedImage, alt: "Imagem ampliada", className: "w-full h-full object-contain transform transition-transform duration-300 hover:scale-185" })) })] }), _jsxs("div", { className: "w-full lg:w-1/2 flex flex-col gap-4", children: [_jsx("h1", { className: "text-3xl lg:text-4xl font-bold text-gray-800 mb-2", children: product.nome }), _jsx("div", { className: "mt-4", children: _jsx("p", { className: "text-3xl lg:text-4xl font-extrabold text-rose-300", children: new Intl.NumberFormat("pt-BR", {
                                            style: "currency",
                                            currency: "BRL",
                                        }).format(product.precoEmCentavos / 100) }) }), _jsx("div", { className: "lg:hidden flex flex-col gap-3 mt-6", children: _jsxs("div", { className: "flex justify-between items-center", children: [_jsx("button", { className: `p-2 rounded-full ${isFavorited ? "text-red-500" : "text-gray-500"} hover:bg-gray-100 transition-colors`, onClick: () => handleAddFavorite(product), children: isFavorited ? (_jsx(MdFavorite, { size: 32 })) : (_jsx(MdOutlineFavoriteBorder, { size: 32 })) }), _jsx("div", { className: "flex gap-3 flex-1 justify-end", children: product.estoque > 0 ? (_jsxs(_Fragment, { children: [_jsx("button", { className: "flex-1 cursor-pointer bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors text-sm font-semibold", onClick: () => handleAddToCart(product), children: "Adicionar ao carrinho" }), _jsx("button", { onClick: () => handleBuyNow(product), className: "flex-1 cursor-pointer bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors text-sm font-semibold", children: "Comprar agora" })] })) : (_jsx("button", { className: "flex-1 cursor-not-allowed bg-gray-400 text-white px-6 py-3 rounded-lg text-sm font-semibold", disabled: true, children: "Esgotado" })) })] }) })] })] }) }), _jsx("div", { className: "bg-white border-t border-gray-200 p-4 shadow-lg", children: _jsx("div", { className: "max-w-4xl mx-auto w-full", children: _jsxs("div", { className: "hidden lg:flex items-center justify-end gap-4", children: [_jsx("button", { className: `p-2 rounded-full cursor-pointer ${isFavorited ? "text-red-500" : "text-gray-500"} hover:bg-gray-100 transition-colors`, onClick: () => handleAddFavorite(product), children: isFavorited ? (_jsx(MdFavorite, { size: 32 })) : (_jsx(MdOutlineFavoriteBorder, { size: 32 })) }), product.estoque > 0 ? (_jsxs(_Fragment, { children: [_jsx("button", { className: "bg-blue-500 cursor-pointer text-white px-8 py-3 rounded-lg hover:bg-blue-600 transition-colors text-base font-semibold", onClick: () => handleAddToCart(product), children: "Adicionar ao carrinho" }), _jsx("button", { onClick: () => handleBuyNow(product), className: "bg-green-500 cursor-pointer text-white px-8 py-3 rounded-lg hover:bg-green-600 transition-colors text-base font-semibold", children: "Comprar agora" })] })) : (_jsx("button", { className: "bg-gray-400 cursor-not-allowed text-white px-8 py-3 rounded-lg text-base font-semibold", disabled: true, children: "Produto esgotado" }))] }) }) })] }));
}
