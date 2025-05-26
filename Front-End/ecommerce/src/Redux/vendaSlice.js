import { createSlice } from "@reduxjs/toolkit";
const initialState = {
    vendaId: "",
    clienteId: "",
    produtos: [],
    total: 0,
    totalPeso: 0,
    status: "",
    metodoPagamento: "",
    statusPagamento: "",
    enderecoEntrega: "",
    dataVenda: "",
    preferenceId: "",
    immediatePurchase: null
};
const vendaSlice = createSlice({
    name: "venda",
    initialState,
    reducers: {
        setVenda: (state, action) => {
            return { ...state, ...action.payload };
        },
        setPesoTotal: (state, action) => {
            state.totalPeso = action.payload;
        },
        setProdutos: (state, action) => {
            state.produtos = action.payload;
        },
        setVendaId: (state, action) => {
            state.vendaId = action.payload;
        },
        setPreferenceId: (state, action) => {
            state.preferenceId = action.payload;
        },
        setTotal: (state, action) => {
            console.log('setTotal payload:', action.payload);
            state.total = action.payload;
        },
        resetVenda: () => initialState, // Reseta os dados da venda
        setImmediatePurchase: (state, action) => {
            state.immediatePurchase = action.payload;
        },
        clearImmediatePurchase: (state) => {
            state.immediatePurchase = null;
        },
    },
});
export const { setVenda, setProdutos, setPesoTotal, setPreferenceId, setVendaId, setTotal, resetVenda, setImmediatePurchase, clearImmediatePurchase } = vendaSlice.actions;
export default vendaSlice.reducer;
