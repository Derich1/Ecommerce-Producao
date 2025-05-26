import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Edit, NumberInput, SelectInput, SimpleForm, TextInput } from "react-admin";
const discountChoices = [
    { id: 'PERCENT', name: 'Percentual' },
    { id: 'FIXED', name: 'Valor Fixo' },
];
export const CupomEdit = (props) => (_jsx(Edit, { ...props, children: _jsxs(SimpleForm, { children: [_jsx(TextInput, { disabled: true, source: "code", label: "C\u00F3digo" }), _jsx(SelectInput, { source: "type", choices: discountChoices, label: "Tipo" }), _jsx(NumberInput, { source: "amount", label: "Valor/Percentual" })] }) }));
