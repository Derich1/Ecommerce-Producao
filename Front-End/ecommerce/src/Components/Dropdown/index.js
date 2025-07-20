import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { applyFilters, updateSelectedBrand, updateSelectedCategory, } from "../../Redux/productSlice";
import { useDispatch } from "react-redux";
function extrairUnicos(produtos, chave) {
    const set = new Set();
    for (const produto of produtos) {
        const valor = produto[chave];
        if (valor) {
            set.add(valor);
        }
    }
    return Array.from(set);
}
const DropdownSimples = ({ titulo, opcoes, tipo, }) => {
    const dispatch = useDispatch();
    const handleClick = (opcao) => {
        if (tipo === "marca") {
            dispatch(updateSelectedBrand(opcao));
        }
        else if (tipo === "categoria") {
            dispatch(updateSelectedCategory(opcao));
        }
        dispatch(applyFilters());
    };
    return (_jsxs("div", { className: "relative inline-block text-left group", children: [_jsx("button", { className: "cursor-pointer text-white px-4 py-2 rounded-md", children: titulo }), _jsx("div", { className: "absolute left-0 top-full hidden group-hover:flex flex-col bg-white shadow-md rounded-md z-10 w-56 max-h-64 overflow-y-auto", children: opcoes.map((opcao, index) => (_jsx("a", { onClick: () => handleClick(opcao), className: "block px-4 py-2 hover:bg-blue-100 cursor-pointer", children: opcao }, index))) })] }));
};
const DropdownGrupos = ({ produtos }) => {
    const dispatch = useDispatch();
    const marcasUnicas = extrairUnicos(produtos, "marca");
    const categoriasUnicas = extrairUnicos(produtos, "categoria");
    const mostrarTodosProdutos = () => {
        dispatch(updateSelectedBrand("Todos"));
        dispatch(updateSelectedCategory("Todos"));
        dispatch(applyFilters());
    };
    return (_jsxs("div", { className: "flex justify-center w-full gap-4 flex-wrap p-4", children: [_jsx("button", { onClick: mostrarTodosProdutos, className: "cursor-pointer text-white px-4 py-2 rounded-md transition", children: "Todos os Produtos" }), _jsx(DropdownSimples, { titulo: "Marca", opcoes: marcasUnicas, tipo: "marca" }), _jsx(DropdownSimples, { titulo: "Categoria", opcoes: categoriasUnicas, tipo: "categoria" })] }));
};
export default DropdownGrupos;
