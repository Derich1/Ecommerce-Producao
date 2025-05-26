// features/packagesSlice.ts
import { createSlice } from '@reduxjs/toolkit';
const initialState = {
    package: null
};
const packagesSlice = createSlice({
    name: 'packages',
    initialState,
    reducers: {
        setPackage: (state, action) => {
            state.package = action.payload;
        },
        clearPackages: (state) => {
            state.package = null;
        }
    },
});
export const { setPackage, clearPackages } = packagesSlice.actions;
export default packagesSlice.reducer;
// Seletor para acessar os pacotes
export const selectPackages = (state) => state.packages.package;
