import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import axios from "axios";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useSelector } from "react-redux";
export const AlterarSenha = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { handleSubmit, register } = useForm();
    const emailRecuperacao = useSelector((state) => state.recuperacao.email);
    const handlePasswordChange = async (data) => {
        // Validação: nova senha e confirmação devem ser iguais
        if (data.novaSenha !== data.confirmarNovaSenha) {
            toast.error("A nova senha e a confirmação devem ser iguais.");
            return;
        }
        try {
            setLoading(true);
            const ResetarSenhaRequestDTO = {
                email: emailRecuperacao,
                novaSenha: data.novaSenha,
                confirmarNovaSenha: data.confirmarNovaSenha,
            };
            console.log(emailRecuperacao);
            const response = await axios.post(`/cliente/reset-password`, ResetarSenhaRequestDTO);
            if (response.status === 200) {
                toast.success("Senha alterada com sucesso!, agora faça o login");
                navigate("/");
            }
            else {
                toast.error("Erro ao alterar a senha. Tente novamente.");
            }
        }
        catch (err) {
            console.error(err.response.data);
            toast.error("Erro ao alterar a senha. Tente novamente.");
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsxs("form", { onSubmit: handleSubmit(handlePasswordChange), className: "max-w-md mx-auto mt-10 p-6 bg-white shadow-md rounded-xl space-y-4", children: [_jsx("h2", { className: "text-2xl font-semibold text-center text-gray-800", children: "Alterar Senha" }), _jsx("div", { children: _jsx("input", { type: "password", placeholder: "Digite sua nova senha", ...register("novaSenha", { required: true }), className: "w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" }) }), _jsx("div", { children: _jsx("input", { type: "password", placeholder: "Digite novamente sua nova senha", ...register("confirmarNovaSenha", { required: true }), className: "w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" }) }), _jsx("div", { className: "flex justify-center", children: loading ? (_jsx("div", { className: "animate-spin rounded-full h-6 w-6 border-2 border-blue-500 border-t-transparent" })) : (_jsx("button", { type: "submit", className: "bg-green-600 cursor-pointer text-white px-6 py-2 rounded-md hover:bg-green-700 transition", children: "Alterar senha" })) })] }));
};
