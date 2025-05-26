import { createSlice } from "@reduxjs/toolkit";
const initialState = {
    cep: "",
    enderecoCompleto: "",
    logradouro: "",
    bairro: "",
    cidade: "",
    estado: "",
    numero: "",
    complemento: "",
};
const enderecoSlice = createSlice({
    name: "endereco",
    initialState,
    reducers: {
        setCep: (state, action) => {
            state.cep = action.payload;
        },
        setEnderecoCompleto: (state, action) => {
            state.enderecoCompleto = action.payload;
        },
        resetEndereco: (state) => {
            state.cep = "";
            state.enderecoCompleto = "";
        },
        setEndereco: (state, action) => {
            Object.assign(state, action.payload);
        },
    },
});
export const { setCep, setEnderecoCompleto, setEndereco, resetEndereco } = enderecoSlice.actions;
export default enderecoSlice.reducer;
