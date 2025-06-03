import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Edit, SimpleForm, TextInput, NumberInput, FormDataConsumer, FunctionField, DateInput, ArrayInput, SimpleFormIterator } from "react-admin";
export const ProdutoEdit = () => {
    return (_jsx(Edit, { children: _jsxs(SimpleForm, { children: [_jsx(TextInput, { source: "id", disabled: true }), _jsx(TextInput, { source: "nome" }), _jsx(ArrayInput, { source: "imagemUrl", label: "Imagens do Produto", children: _jsx(SimpleFormIterator, { children: _jsx(TextInput, { source: "", label: "URL da Imagem" }) }) }), _jsx(NumberInput, { source: "precoEmCentavos" }), _jsx(DateInput, { source: "promotionStart", label: "In\u00EDcio Promo\u00E7\u00E3o" }), _jsx(DateInput, { source: "promotionEnd", label: "Fim Promo\u00E7\u00E3o" }), _jsx(FormDataConsumer, { children: ({ formData }) => (_jsx(NumberInput, { source: "promotionalPrice", label: "Pre\u00E7o Promocional", validate: value => {
                            if (value == null)
                                return undefined;
                            const originalPrice = formData.precoEmCentavos;
                            return value < originalPrice
                                ? undefined
                                : 'Deve ser menor que o preço original';
                        } })) }), _jsx(FormDataConsumer, { children: ({ formData, ...rest }) => formData.precoEmCentavos != null &&
                        formData.promotionalPrice != null ? (_jsx(FunctionField, { ...rest, label: "Desconto Aplicado", render: () => `${Math.round((1 - formData.promotionalPrice / formData.precoEmCentavos) * 100)}%` })) : null }), _jsx(TextInput, { source: "estoque" })] }) }));
};
