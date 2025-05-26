import { createSlice } from "@reduxjs/toolkit";
const initialState = {
    cupom: "",
    desconto: 0,
    tipoCupom: undefined
};
const cupomSlice = createSlice({
    name: "cupom",
    initialState,
    reducers: {
        setDesconto: (state, action) => {
            console.log("setDesconto: ", action.payload);
            state.desconto = action.payload;
        },
        setCupom: (state, action) => {
            state.cupom = action.payload;
        },
        setTipoCupom: (state, action) => {
            state.tipoCupom = action.payload;
        },
    },
});
export const { setDesconto, setCupom, setTipoCupom } = cupomSlice.actions;
export default cupomSlice.reducer;
