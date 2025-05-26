import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useContext } from "react";
import { useSelector } from "react-redux";
const AuthContext = createContext(undefined);
export function AuthProvider({ children }) {
    // Busca os dados diretamente do Redux Persist
    const { user, token } = useSelector((state) => state.user);
    const value = {
        user,
        token,
        isAuthenticated: !!token // Verificação simples de autenticação
    };
    return (_jsx(AuthContext.Provider, { value: value, children: children }));
}
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth deve ser usado dentro de um AuthProvider");
    }
    return context;
}
