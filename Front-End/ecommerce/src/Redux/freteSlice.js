import { createSlice } from "@reduxjs/toolkit";
const initialState = {
    fretes: [],
    freteSelecionado: null,
};
const freteSlice = createSlice({
    name: "frete",
    initialState,
    reducers: {
        setFretes: (state, action) => {
            state.fretes = action.payload;
        },
        setFreteSelecionado: (state, action) => {
            state.freteSelecionado = action.payload;
        },
        clearFretes: (state) => {
            state.fretes = [];
            state.freteSelecionado = null;
        },
        clearFreteSelecionado: (state) => {
            state.freteSelecionado = null;
        },
    },
});
export const { setFretes, setFreteSelecionado, clearFretes, clearFreteSelecionado } = freteSlice.actions;
export default freteSlice.reducer;
