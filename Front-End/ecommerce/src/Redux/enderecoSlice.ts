import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface EnderecoState {
  cep: string;
  enderecoCompleto: string;
  logradouro: string;
  bairro: string;
  cidade: string;
  estado: string;
  numero: string;
  complemento: string;
}

const initialState: EnderecoState = {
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
    setCep: (state, action: PayloadAction<string>) => {
      state.cep = action.payload;
    },
    setEnderecoCompleto: (state, action: PayloadAction<string>) => {
      state.enderecoCompleto = action.payload;
    },
    resetEndereco: (state) => {
      state.cep = "";
      state.enderecoCompleto = "";
    },
    setEndereco: (state, action: PayloadAction<Partial<EnderecoState>>) => {
      Object.assign(state, action.payload);
    },
  },
});

export const { setCep, setEnderecoCompleto, setEndereco, resetEndereco } = enderecoSlice.actions;
export default enderecoSlice.reducer;
