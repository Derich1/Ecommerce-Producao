import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
export default function ProductCarousel({ images }) {
    const [hovered, setHovered] = useState(false);
    return (_jsxs("div", { className: "relative w-full h-full transition-all duration-500 ease-in-out", onMouseEnter: () => setHovered(true), onMouseLeave: () => setHovered(false), children: [_jsx("img", { src: images[0], alt: "Imagem 1", className: `absolute inset-0 w-full h-full object-contain transition-opacity duration-500 ${hovered ? "opacity-0" : "opacity-100"}` }), images[1] && (_jsx("img", { src: images[1], alt: "Imagem 2", className: `absolute inset-0 w-full h-full object-contain transition-opacity duration-500 ${hovered ? "opacity-100" : "opacity-0"}` }))] }));
}
