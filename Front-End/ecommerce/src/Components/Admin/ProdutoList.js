import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { List, Datagrid, TextField, EditButton, DeleteButton, FunctionField } from "react-admin";
export const ProdutoList = () => (_jsx(List, { children: _jsxs(Datagrid, { children: [_jsx(TextField, { source: "id" }), _jsx(TextField, { source: "nome" }), _jsx(TextField, { source: "precoEmCentavos", label: "Pre\u00E7o (centavos)" }), _jsx(FunctionField, { label: "Desconto (%)", render: record => record.precoEmCentavos && record.promotionalPrice
                    ? `${Math.round((1 - record.promotionalPrice / record.precoEmCentavos) * 100)}%`
                    : '-' }), _jsx(TextField, { source: "estoque" }), _jsx(EditButton, {}), _jsx(DeleteButton, {})] }) }));
