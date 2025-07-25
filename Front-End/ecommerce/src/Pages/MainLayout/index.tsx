// MainLayout.tsx
import { Outlet, useMatch } from "react-router-dom";
import Header from "../../Components/Header";
import Footer from "../../Components/Footer";

export const MainLayout = () => {
  const categorias = [
    "Todos",
    "Perfume",
    "Colônia",
    "Refil",
    "Sabonete",
    "Body Splash",
    "Sabonete Líquido",
    "Refil",
    "Creme",
    "Hidratante",
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <Header categories={categorias} />
      <main className="flex-grow">
        <Outlet /> {/* Isso renderiza as sub-rotas */}
      </main>
      <Footer />
    </div>
  );
};
