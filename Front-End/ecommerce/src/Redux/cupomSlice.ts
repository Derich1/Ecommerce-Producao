import { createSlice } from "@reduxjs/toolkit";

interface CupomState {
  desconto: number;
}

const initialState: CupomState = {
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
  },
});

export const { setDesconto } = cupomSlice.actions;
export default cupomSlice.reducer;
