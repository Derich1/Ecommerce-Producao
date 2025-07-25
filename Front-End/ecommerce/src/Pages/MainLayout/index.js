import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// MainLayout.tsx
import { Outlet } from "react-router-dom";
import Header from "../../Components/Header";
import Footer from "../../Components/Footer";
export const MainLayout = () => {
    const categorias = [
        "Todos",
        "Perfume",
        "Colônia",
        "Refil",
        "Sabonete",
        "Body Splash",
        "Sabonete Líquido",
        "Refil",
        "Creme",
        "Hidratante",
    ];
    return (_jsxs("div", { className: "flex flex-col min-h-screen", children: [_jsx(Header, { categories: categorias }), _jsxs("main", { className: "flex-grow", children: [_jsx(Outlet, {}), " "] }), _jsx(Footer, {})] }));
};
