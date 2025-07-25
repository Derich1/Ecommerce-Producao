import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useParams } from "react-router-dom";
import axios from "axios";
import { useEffect, useRef, useState } from "react";
export const DescritivoProduto = () => {
    const { id } = useParams();
    const [produto, setProduto] = useState(null);
    const imageRef = useRef(null);
    const [selectedImage, setSelectedImage] = useState("");
    useEffect(() => {
        if (produto?.imagemUrl?.length) {
            setSelectedImage(produto.imagemUrl[0]);
        }
    }, [produto]);
    useEffect(() => {
        handleBuscarProduto();
    }, []);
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
    const handleBuscarProduto = async () => {
        const response = await axios.get(`/produto/${id}`);
        setProduto(response.data);
    };
    if (!produto)
        return _jsx("p", { children: "Carregando..." });
    return (_jsx("div", { className: "p-6", children: _jsxs("div", { className: "flex flex-col lg:flex-row gap-8 lg:gap-12", children: [_jsxs("div", { className: "w-full lg:w-1/2 flex flex-col items-start gap-4", children: [_jsx("div", { className: "w-full overflow-hidden rounded-lg border border-gray-200", onMouseMove: handleMouseMove, onMouseLeave: handleMouseLeave, children: selectedImage && (_jsx("img", { ref: imageRef, src: selectedImage, alt: "Imagem ampliada", className: "w-full h-[400px] object-contain transform transition-transform duration-300 hover:scale-110" })) }), _jsx("div", { className: "flex flex-wrap gap-2", children: produto.imagemUrl.map((url, idx) => (_jsx("img", { src: url, alt: `Thumbnail ${idx + 1}`, onClick: () => setSelectedImage(url), className: `w-20 h-20 object-cover cursor-pointer rounded-md border-2 transition-colors duration-200 ${selectedImage === url
                                    ? "border-blue-500"
                                    : "border-gray-200 hover:border-gray-400"}` }, idx))) })] }), _jsxs("div", { className: "w-full lg:w-1/2 flex flex-col justify-start", children: [_jsx("h1", { className: "text-3xl font-bold mb-4", children: produto.nome }), _jsx("p", { className: "text-lg lg:text-xl text-gray-600 leading-relaxed", children: produto.descricao })] })] }) }));
};
