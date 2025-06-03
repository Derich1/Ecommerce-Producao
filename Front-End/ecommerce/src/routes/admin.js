import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import simpleRestProvider from "ra-data-simple-rest"; // ✅ Adicionado corretamente
import { Admin, Resource } from 'react-admin';
import { ProdutoList } from "../Components/Admin/ProdutoList";
import { ProdutoEdit } from "../Components/Admin/ProdutoEdit";
import { ProdutoCreate } from "../Components/Admin/ProdutoCreate";
import { authProvider } from "../AuthProvider";
import CustomLoginPage from "../CustomLandingPage";
import { CupomCreate } from "../Components/Admin/CupomCreate";
import { CupomEdit } from "../Components/Admin/CupomEdit";
import { CupomList } from "../Components/Admin/CupomList";
const apiUrl = '';
const dataProvider = {
    ...simpleRestProvider(apiUrl),
    getList: async (resource) => {
        const response = await fetch(`/${resource}`);
        const data = await response.json();
        return { data, total: data.length };
    },
    getOne: async (resource, params) => {
        const response = await fetch(`/${resource}/${params.id}`);
        const data = await response.json();
        return { data };
    },
    create: async (resource, params) => {
        const response = await fetch(`/${resource}/cadastrar`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(params.data),
        });
        const textResponse = await response.text();
        console.log(textResponse);
        return { data: { message: textResponse } };
    },
    delete: async (resource, params) => {
        const response = await fetch(`/${resource}/deletar/${params.id}`, {
            method: 'DELETE',
        });
        const data = await response.json();
        return { data };
    },
    update: async (resource, params) => {
        const response = await fetch(`/${resource}/${params.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(params.data),
        });
        const data = await response.json();
        return { data };
    },
};
export const AdminPanel = () => {
    return (_jsx(Admin, { basename: "/admin", loginPage: CustomLoginPage, authProvider: authProvider, requireAuth: true, dataProvider: dataProvider, children: (permissions) => (_jsx(_Fragment, { children: (permissions.includes('ADMIN') || permissions.includes('superadmin')) && (_jsxs(_Fragment, { children: [_jsx(Resource, { name: "produto", list: ProdutoList, edit: ProdutoEdit, create: ProdutoCreate }), _jsx(Resource, { name: "cupom", list: CupomList, edit: CupomEdit, create: CupomCreate })] })) })) }));
};
