import { createSlice } from "@reduxjs/toolkit";

interface CupomState {
  desconto: number;
  cupom: string;
}

const initialState: CupomState = {
  cupom: "",
  desconto: 0
};

const cupomSlice = createSlice({
  name: "cupom",
  initialState,
  reducers: {
    setDesconto: (state, action) => {
      console.log("setDesconto: ", action.payload)
      state.desconto = action.payload;
    },
    setCupom: (state, action) => {
      state.cupom = action.payload;
    },
  },
});

export const { setDesconto, setCupom } = cupomSlice.actions;
export default cupomSlice.reducer;
