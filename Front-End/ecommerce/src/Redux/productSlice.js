import { createSlice } from "@reduxjs/toolkit";
const initialState = {
    allProducts: [],
    filteredProducts: [],
    searchQuery: "",
    selectedBrand: "Todos",
    selectedCategory: "Todos"
};
const productSlice = createSlice({
    name: "products",
    initialState,
    reducers: {
        setProducts(state, action) {
            state.allProducts = action.payload;
            state.filteredProducts = action.payload;
        },
        updateSearchQuery(state, action) {
            state.searchQuery = action.payload;
        },
        updateSelectedCategory(state, action) {
            state.selectedCategory = action.payload;
        },
        updateSelectedBrand(state, action) {
            state.selectedBrand = action.payload;
        },
        applyFilters(state) {
            const query = state.searchQuery.toLowerCase();
            const brand = state.selectedBrand;
            const category = state.selectedCategory;
            state.filteredProducts = state.allProducts.filter((product) => {
                const matchesQuery = product.nome.toLowerCase().includes(query);
                const matchesBrand = brand === "Todos" || product.marca === brand;
                const matchesCategory = category === "Todos" || product.categoria === category;
                return matchesQuery && matchesBrand && matchesCategory;
            });
        }
    },
});
export const { setProducts, updateSearchQuery, updateSelectedBrand, applyFilters, updateSelectedCategory } = productSlice.actions;
export default productSlice.reducer;
