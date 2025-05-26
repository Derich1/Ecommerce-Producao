import { createSlice } from "@reduxjs/toolkit";
const initialState = {
    token: null,
    user: null,
};
const userSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        loginSuccess: (state, action) => {
            state.token = action.payload.token;
            state.user = action.payload.user;
        },
        updateUser: (state, action) => {
            state.token = action.payload.token;
            state.user = action.payload.user;
        },
        logout: (state) => {
            state.token = null;
            state.user = null;
        },
    },
});
export const { loginSuccess, logout, updateUser } = userSlice.actions;
export default userSlice.reducer;
