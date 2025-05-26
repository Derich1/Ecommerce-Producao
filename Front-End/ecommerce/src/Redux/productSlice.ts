import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type Product = {
  promotionalPrice?: number;
  id: string;
  nome: string;
  precoEmCentavos: number;
  imagemUrl: string[];
  marca: string;
  categoria: string;
  width: number;
  height: number;
  length: number;
  weight: number;
  estoque: number;
  promotionStart?: number;
  promotionEnd?: number;
};

type ProductState = {
  allProducts: Product[];
  filteredProducts: Product[]; 
  searchQuery: string; 
  selectedBrand: string;
  selectedCategory: string;
};

const initialState: ProductState = {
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
    setProducts(state, action: PayloadAction<Product[]>) {
      state.allProducts = action.payload;
      state.filteredProducts = action.payload;
    },
    updateSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    updateSelectedCategory(state, action: PayloadAction<string>) {
      state.selectedCategory = action.payload;
    },
    updateSelectedBrand(state, action: PayloadAction<string>) {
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


export const { setProducts,
  updateSearchQuery,
  updateSelectedBrand,
  applyFilters,
  updateSelectedCategory } = productSlice.actions;
export default productSlice.reducer;
