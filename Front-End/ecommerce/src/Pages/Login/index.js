import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { loginSuccess } from "../../Redux/userSlice";
export default function Login() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const schema = z.object({
        email: z
            .string()
            .nonempty("O e-mail é obrigatório")
            .email("Digite um e-mail válido"),
        senha: z
            .string()
            .nonempty("A senha é obrigatória")
            .min(6, "A senha deve conter pelo menos 6 caracteres"),
    });
    const { register, handleSubmit, formState: { errors }, } = useForm({
        resolver: zodResolver(schema),
    });
    const onSubmit = async (data) => {
        try {
            const response = await axios.post(`/cliente/login`, data);
            if (response.status === 200) {
                const { token, id, nome, email, numeroDocumento, telefone, datanascimento, } = response.data;
                // Armazena no Redux
                dispatch(loginSuccess({
                    token,
                    user: {
                        id,
                        nome,
                        email,
                        numeroDocumento,
                        telefone,
                        datanascimento,
                    },
                }));
                navigate("/");
            }
        }
        catch (error) {
            console.error("Erro ao fazer login:", error);
            alert("E-mail ou senha incorretos.");
        }
    };
    return (_jsxs(_Fragment, { children: [_jsxs("form", { onSubmit: handleSubmit(onSubmit), className: "max-w-3xl mx-auto p-8 bg-white shadow-lg rounded-lg mt-12 mb-10", children: [_jsx("h1", { className: "text-4xl font-semibold text-center text-gray-800 mb-8", children: "Acesse sua conta" }), _jsxs("div", { className: "mb-6", children: [_jsx("input", { type: "text", placeholder: "E-mail", className: "input w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500", ...register("email"), id: "email" }), errors.email && (_jsx("p", { className: "text-red-500 text-sm mt-1", children: String(errors.email.message) }))] }), _jsxs("div", { className: "mb-6", children: [_jsx("input", { type: "password", placeholder: "Senha", className: "input w-full p-4 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500", ...register("senha") }), errors.senha && (_jsx("p", { className: "text-red-500 text-sm mt-1", children: String(errors.senha.message) }))] }), _jsx("button", { type: "submit", className: "cursor-pointer w-full bg-blue-500 text-white py-4 rounded-lg hover:bg-blue-600 transition-colors", children: "Login" }), _jsx("div", { className: "mt-6 text-center", children: _jsx(Link, { to: "/cadastro", className: "text-blue-500 hover:text-blue-700", children: "Ainda n\u00E3o possui uma conta? Cadastre-se." }) })] }), _jsx("div", { className: "text-center mt-4", children: _jsx(Link, { to: "/esqueceuSenha", className: "text-sm text-blue-500 hover:text-blue-700 hover:underline transition", children: "Esqueceu a senha?" }) })] }));
}
