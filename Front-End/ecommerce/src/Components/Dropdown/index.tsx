import React from "react";
import {
  applyFilters,
  updateSelectedBrand,
  updateSelectedCategory,
} from "../../Redux/productSlice";
import { useDispatch } from "react-redux";

type Produto = {
  nome: string;
  categoria: string;
  marca: string;
};

type AgrupamentoUnico = string[];

function extrairUnicos(
  produtos: Produto[],
  chave: keyof Produto
): AgrupamentoUnico {
  const set = new Set<string>();

  for (const produto of produtos) {
    const valor = produto[chave];
    if (valor) {
      set.add(valor);
    }
  }

  return Array.from(set);
}

const DropdownSimples = ({
  titulo,
  opcoes,
  tipo,
}: {
  titulo: string;
  opcoes: string[];
  tipo: "marca" | "categoria";
}) => {
  const dispatch = useDispatch();

  const handleClick = (opcao: string) => {
    if (tipo === "marca") {
      dispatch(updateSelectedBrand(opcao));
    } else if (tipo === "categoria") {
      dispatch(updateSelectedCategory(opcao));
    }

    dispatch(applyFilters());
  };

  return (
    <div className="relative inline-block text-left group">
      <button className="cursor-pointer text-white px-4 py-2 rounded-md">
        {titulo}
      </button>

      <div className="absolute left-0 top-full hidden group-hover:flex flex-col bg-white shadow-md rounded-md z-10 w-56 max-h-64 overflow-y-auto">
        {opcoes.map((opcao, index) => (
          <a
            key={index}
            onClick={() => handleClick(opcao)}
            className="block px-4 py-2 hover:bg-blue-100 cursor-pointer"
          >
            {opcao}
          </a>
        ))}
      </div>
    </div>
  );
};

const DropdownGrupos = ({ produtos }: { produtos: Produto[] }) => {
  const dispatch = useDispatch();
  const marcasUnicas = extrairUnicos(produtos, "marca");
  const categoriasUnicas = extrairUnicos(produtos, "categoria");
  const mostrarTodosProdutos = () => {
    dispatch(updateSelectedBrand("Todos"));
    dispatch(updateSelectedCategory("Todos"));
    dispatch(applyFilters());
  };

  return (
    <div className="flex justify-center w-full gap-4 flex-wrap p-4">
      <button
        onClick={mostrarTodosProdutos}
        className="cursor-pointer text-white px-4 py-2 rounded-md transition"
      >
        Todos os Produtos
      </button>
      <DropdownSimples titulo="Marca" opcoes={marcasUnicas} tipo="marca" />
      <DropdownSimples
        titulo="Categoria"
        opcoes={categoriasUnicas}
        tipo="categoria"
      />
    </div>
  );
};

export default DropdownGrupos;
