import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
export const EmailEnviado = () => {
    const { register, handleSubmit, formState: { errors }, } = useForm();
    const emailRecuperacao = useSelector((state) => state.recuperacao.email);
    const [mensagemBackend, setMensagemBackend] = useState("");
    const navigate = useNavigate();
    const onSubmit = async (data) => {
        const validarCodigoRequestDTO = {
            email: emailRecuperacao,
            codigo: data.codigo,
        };
        try {
            const response = await axios.post("/cliente/validarCodigo", validarCodigoRequestDTO);
            setMensagemBackend(response.data);
            navigate("/alterarSenha");
        }
        catch (error) {
            setMensagemBackend(error.response.data);
            console.log(error.response.data);
            console.log(error.response);
        }
    };
    return (_jsx("div", { className: "flex items-center justify-center mt-10 px-4", children: _jsxs("div", { className: "bg-white shadow-lg rounded-2xl p-8 max-w-md w-full text-center", children: [_jsx("h1", { className: "text-2xl font-bold text-gray-800 mb-4", children: "Verifique seu e-mail" }), _jsxs("p", { className: "text-gray-700 mb-4", children: ["Enviamos um c\u00F3digo de recupera\u00E7\u00E3o para o e-mail informado.", _jsx("br", {}), "Digite-o abaixo para redefinir sua senha."] }), _jsxs("p", { className: "text-sm text-gray-500 mb-6", children: ["O c\u00F3digo expira em", " ", _jsx("span", { className: "font-medium text-red-600", children: "10 minutos" }), "."] }), _jsxs("form", { onSubmit: handleSubmit(onSubmit), className: "flex flex-col gap-4", children: [_jsx("input", { type: "text", maxLength: 8, placeholder: "Digite o c\u00F3digo (ex: 123456)", ...register("codigo", {
                                required: "O código é obrigatório",
                                pattern: {
                                    value: /^[0-9]{8}$/,
                                    message: "O código deve ter 8 dígitos numéricos",
                                },
                            }), className: "border rounded-md px-4 py-2 text-center text-lg tracking-widest outline-none focus:ring-2 focus:ring-blue-400" }), errors.codigo && (_jsx("span", { className: "text-red-500 text-sm", children: errors.codigo.message })), _jsx("button", { type: "submit", className: "bg-rose-400 cursor-pointer text-white py-2 rounded-md hover:bg-rose-500 transition", children: "Confirmar c\u00F3digo" })] }), mensagemBackend && (_jsx("p", { className: "mt-4 text-center text-sm text-red-600", children: mensagemBackend }))] }) }));
};
