import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Route, Routes } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import Home from "../Pages/Home";
import Cadastro from "../Pages/Cadastro";
import PrivateRoute from "./PrivateRoute";
import Perfil from "../Pages/Perfil";
import Favoritos from "../Pages/Favoritos";
import Produto from "../Pages/Produto";
import Compra from "../Pages/Compra";
import Pagamento from "../Pages/Pagamento";
import StatusPage from "../Pages/StatusPage";
import Login from "../Pages/Login";
import { AdminPanel } from "./admin";
import { MainLayout } from "../Pages/MainLayout";
import { EsqueceuSenha } from "../Pages/EsqueceuSenha";
import { EmailEnviado } from "../Pages/EmailEnviado";
import { AlterarSenha } from "../Pages/AlterarSenha";
import { DescritivoProduto } from "../Pages/DescritivoProduto";
export default function AppRoutes() {
    return (_jsxs("div", { className: "flex flex-col min-h-screen", children: [_jsx(ToastContainer, { position: "top-right", autoClose: 3000, hideProgressBar: false, newestOnTop: false, closeOnClick: true, rtl: false, pauseOnFocusLoss: true, draggable: true, pauseOnHover: true, style: { zIndex: 100000 } }), _jsxs(Routes, { children: [_jsxs(Route, { element: _jsx(MainLayout, {}), children: [_jsx(Route, { index: true, element: _jsx(Home, {}) }), _jsx(Route, { path: "cadastro", element: _jsx(Cadastro, {}) }), _jsx(Route, { path: "login", element: _jsx(Login, {}) }), _jsx(Route, { path: "favoritos", element: _jsx(Favoritos, {}) }), _jsx(Route, { path: "produto/:id", element: _jsx(Produto, {}) }), _jsx(Route, { path: "descricaoProduto/:id", element: _jsx(DescritivoProduto, {}) }), _jsx(Route, { path: "perfil", element: _jsx(PrivateRoute, { children: _jsx(Perfil, {}) }) }), _jsx(Route, { path: "compra", element: _jsx(Compra, {}) }), _jsx(Route, { path: "pagamento", element: _jsx(Pagamento, {}) }), _jsx(Route, { path: "status/:status", element: _jsx(StatusPage, {}) }), _jsx(Route, { path: "esqueceuSenha", element: _jsx(EsqueceuSenha, {}) }), _jsx(Route, { path: "emailEnviado", element: _jsx(EmailEnviado, {}) }), _jsx(Route, { path: "alterarSenha", element: _jsx(AlterarSenha, {}) })] }), _jsx(Route, { path: "/admin/*", element: _jsx(AdminPanel, {}) })] })] }));
}
