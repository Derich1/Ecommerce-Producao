import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Datagrid, DeleteButton, EditButton, List, NumberField, TextField } from "react-admin";
export const CupomList = (props) => (_jsx(List, { ...props, children: _jsxs(Datagrid, { rowClick: "edit", children: [_jsx(TextField, { source: "code", label: "C\u00F3digo" }), _jsx(TextField, { source: "type", label: "Tipo" }), _jsx(NumberField, { source: "amount", label: "Valor/Percentual" }), _jsx(EditButton, {}), _jsx(DeleteButton, {})] }) }));
