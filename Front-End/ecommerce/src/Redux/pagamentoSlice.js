import { createSlice } from '@reduxjs/toolkit';
const initialState = {
    clienteSecret: "",
    selectedCardType: ""
};
const pagamentoSlice = createSlice({
    name: 'pagamento',
    initialState,
    reducers: {
        setClienteSecret: (state, action) => {
            state.clienteSecret = action.payload;
        },
        setCardType: (state, action) => {
            state.selectedCardType = action.payload;
        },
    },
});
export const { setClienteSecret, setCardType } = pagamentoSlice.actions;
export default pagamentoSlice.reducer;
