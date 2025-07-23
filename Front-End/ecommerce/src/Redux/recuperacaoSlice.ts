// src/store/recuperacaoSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface RecuperacaoState {
  email: string | null;
}

const initialState: RecuperacaoState = {
  email: null,
};

const recuperacaoSlice = createSlice({
  name: "recuperacao",
  initialState,
  reducers: {
    setEmailRecuperacao: (state, action: PayloadAction<string>) => {
      state.email = action.payload;
    },
    limparEmailRecuperacao: (state) => {
      state.email = null;
    },
  },
});

export const { setEmailRecuperacao, limparEmailRecuperacao } =
  recuperacaoSlice.actions;
export default recuperacaoSlice.reducer;
