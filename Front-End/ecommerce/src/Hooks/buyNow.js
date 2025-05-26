import { useDispatch, useSelector } from "react-redux";
import { setImmediatePurchase } from "../Redux/vendaSlice";
import { useNavigate } from "react-router-dom";
export const useHandleBuyNow = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const user = useSelector((state) => state.user);
    // verificar se tem estoque
    const handleBuyNow = (product) => {
        if (!user.user) {
            alert("Conecte-se a uma conta para prosseguir com a compra");
            navigate("/login");
            return;
        }
        const produtoComprado = {
            id: product.id,
            quantidade: 1,
            nome: product.nome,
            precoEmCentavos: product.precoEmCentavos,
            imagemUrl: product.imagemUrl,
            width: product.width,
            height: product.height,
            length: product.length,
            weight: product.weight,
            descricao: product.descricao
        };
        console.log("produto no buynow", produtoComprado.descricao);
        dispatch(setImmediatePurchase(produtoComprado));
        navigate("/compra");
    };
    return handleBuyNow;
};
