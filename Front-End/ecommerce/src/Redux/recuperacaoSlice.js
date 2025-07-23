// src/store/recuperacaoSlice.ts
import { createSlice } from "@reduxjs/toolkit";
const initialState = {
    email: null,
};
const recuperacaoSlice = createSlice({
    name: "recuperacao",
    initialState,
    reducers: {
        setEmailRecuperacao: (state, action) => {
            state.email = action.payload;
        },
        limparEmailRecuperacao: (state) => {
            state.email = null;
        },
    },
});
export const { setEmailRecuperacao, limparEmailRecuperacao } = recuperacaoSlice.actions;
export default recuperacaoSlice.reducer;
