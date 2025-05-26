import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/CustomLoginPage.tsx
import { useState } from 'react';
import { useLogin, useNotify, Link } from 'react-admin';
import { useForm } from 'react-hook-form';
import { Box, Button, TextField, Typography, Stack } from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
const CustomLoginPage = () => {
    const login = useLogin();
    const notify = useNotify();
    const [loading, setLoading] = useState(false);
    const { register, handleSubmit, formState: { errors } } = useForm();
    const onSubmit = async (data) => {
        setLoading(true);
        try {
            await login({
                email: data.email,
                senha: data.senha,
            }, '/admin'); // Redireciona para /admin após login
        }
        catch (error) {
            notify(typeof error === 'string' ? error : 'Erro ao fazer login. Verifique suas credenciais.', { type: 'error' });
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsxs(Box, { sx: {
            display: 'flex',
            flexDirection: 'column',
            minHeight: '100vh',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'radial-gradient(circle at center, #f5f7fa 0%, #c3cfe2 100%)',
        }, children: [_jsxs(Box, { component: "form", onSubmit: handleSubmit(onSubmit), sx: {
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 2,
                    width: '100%',
                    maxWidth: 400,
                    p: 4,
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    boxShadow: 3,
                }, children: [_jsxs(Stack, { alignItems: "center", gap: 1, children: [_jsx(LockOutlinedIcon, { sx: { fontSize: 40, color: 'primary.main' } }), _jsx(Typography, { variant: "h5", component: "h1", children: "Painel Administrativo" })] }), _jsx(TextField, { ...register('email', {
                            required: 'Email é obrigatório',
                            pattern: {
                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                message: 'Email inválido'
                            }
                        }), label: "Email", type: "email", error: !!errors.email, helperText: errors.email?.message, fullWidth: true, autoFocus: true }), _jsx(TextField, { ...register('senha', {
                            required: 'Senha é obrigatória',
                            minLength: {
                                value: 4,
                                message: 'Senha deve ter pelo menos 8 caracteres'
                            }
                        }), label: "Senha", type: "password", error: !!errors.senha, helperText: errors.senha?.message, fullWidth: true }), _jsx(Button, { type: "submit", variant: "contained", size: "large", disabled: loading, fullWidth: true, sx: { mt: 2 }, children: loading ? 'Carregando...' : 'Entrar' }), _jsx(Typography, { variant: "body2", textAlign: "center", mt: 2, children: _jsx(Link, { to: "/redefinir-senha", color: "textSecondary", children: "Esqueceu sua senha?" }) })] }), _jsx(Box, { mt: 4, textAlign: "center", children: _jsxs(Typography, { variant: "body2", color: "textSecondary", children: ["\u00A9 ", new Date().getFullYear(), " Sua Empresa. Todos os direitos reservados."] }) })] }));
};
export default CustomLoginPage;
