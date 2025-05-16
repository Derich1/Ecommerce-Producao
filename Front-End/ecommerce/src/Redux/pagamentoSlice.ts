
import { createSlice } from '@reduxjs/toolkit';

interface PagamentoState {
  clienteSecret: string;
  selectedCardType: string;
}

const initialState: PagamentoState = {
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