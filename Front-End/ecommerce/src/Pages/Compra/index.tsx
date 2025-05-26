import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../Redux/store";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { setPesoTotal, setPreferenceId, setProdutos, setTotal, setVendaId } from "../../Redux/vendaSlice";
import { setCep } from "../../Redux/enderecoSlice";
import { setFretes } from "../../Redux/freteSlice";
import { useBoxPacking } from "../../Hooks/useBoxPacking";
import { setPackage } from "../../Redux/packageSlice";
import { setCupom, setDesconto, setTipoCupom } from "../../Redux/cupomSlice";
import ProductCarousel from "../../Components/ProductCarousel";

interface Box {
  id: number;
  name: string;
  height: number; // em cm  
  width: number;  // em cm
  length: number; // em cm
}

interface ProductDimensions {
  id: string;
  nome: string;
  length: number;
  width: number;
  height: number;
  weight: number;
  quantity: number;
}

interface Package {
  boxId: number;
  boxNumber: number;
  height: number;
  width: number;
  length: number;
  weight: number;
  volume: number;
  products: {
    productName: string;
    quantity: number;
    weight: number;
    dimensions: {
      length: number;
      width: number;
      height: number;
    };
    orientation: [number, number, number];
  }[];
}

interface FormData {
  address: string;
  cupom: string; // opcional aqui
};

const Compra: React.FC = () => {
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const immediatePurchase = useSelector((state: RootState) => state.venda.immediatePurchase);
  const itemsToCheckout = immediatePurchase ? [immediatePurchase] : cartItems;
  const totalPrice = itemsToCheckout.reduce((acc, item) => acc + item.precoEmCentavos * item.quantidade, 0);
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.user);
  const dispatch = useDispatch();
  const desconto = useSelector((state: RootState) => state.cupom.desconto)
  const [mensagem, setMensagem] = useState("")
  const [novoTotal, setNovoTotal] = useState<number | null>(null)
  const [tipoCupomState, setTipoCupomState] = useState("")
  const totalRedux = useSelector((state: RootState) => state.venda.total)
  const [cupomAplicado, setCupomAplicado] = useState<boolean | null>(null);

  const products: ProductDimensions[] = itemsToCheckout.map(item => ({
    id: item.id,
    nome: item.nome,
    length: item.length,
    width: item.width,
    height: item.height,
    weight: item.weight,
    quantity: item.quantidade
  }));

  const boxes: Box[] = [
    { id: 1, name: "a", height: 6, width: 11, length: 16 },
    { id: 2, name: "b", height: 6, width: 13, length: 20 },
    { id: 3, name: "c", height: 8, width: 14, length: 20 },
    { id: 4, name: "d", height: 8, width: 11, length: 16 },
    { id: 5, name: "e", height: 10, width: 11, length: 16 },
    { id: 6, name: "f", height: 10, width: 14, length: 20 },
    { id: 7, name: "g", height: 10, width: 15, length: 24 },
    { id: 8, name: "h", height: 15, width: 15, length: 15 },
    { id: 9, name: "i", height: 20, width: 20, length: 20 }
  ];

  const [packagingResult, setPackagingResult] = useState<Package | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { packProducts } = useBoxPacking(products, boxes);

  useEffect(() => {
    const calculatePackaging = () => {
      try {
        // packProducts retorna um PackagingResult (array de PackBox)
        const result = packProducts();
        if (result && result.length > 0) {
          // Como sempre haverá apenas um item, extraímos o primeiro
          const pack = result[0];
          const pkg: Package = {
            boxId: pack.box.id,
            boxNumber: 1, // Apenas um pacote
            height: pack.box.height,
            width: pack.box.width,
            length: pack.box.length,
            weight: pack.products.reduce(
              (acc, prod) => acc + prod.product.weight * prod.quantity,
              0
            ),
            volume: pack.box.height * pack.box.width * pack.box.length,
            products: pack.products.map((prod) => ({
              productName: prod.product.nome,
              quantity: prod.quantity,
              weight: prod.product.weight,
              dimensions: {
                length: prod.product.length,
                width: prod.product.width,
                height: prod.product.height,
              },
              orientation: prod.orientation,
            })),
          };
          setPackagingResult(pkg);
        } else {
          setPackagingResult(null);
        }
      } catch (err: any) {
        setError(err.message);
      }
    };

    calculatePackaging();
  }, []); // Se necessário, adicione dependências

  const [formData, setFormData] = useState<FormData>({
    address: "",
    cupom: ""
  });

  const [cepError, setCepError] = useState("");

  // Função para formatar CEP automaticamente (XXXXX-XXX)
  const formatCep = (cep: string) => {
    return cep
      .replace(/\D/g, "")
      .replace(/^(\d{5})(\d)/, "$1-$2")
      .slice(0, 9);
  };

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const formattedCep = formatCep(value);

    setFormData({ ...formData, [name]: formattedCep });

    if (formattedCep.length === 9) {
      validarCep(formattedCep);
      dispatch(setCep(formattedCep));
    } else {
      setCepError("Digite um CEP válido.");
    }
  };

  const validarCep = async (cep: string) => {
    try {
      const response = await axios.get(`https://viacep.com.br/ws/${cep.replace("-", "")}/json/`);
      if (response.data.erro) {
        setCepError("CEP inválido.");
      } else {
        setCepError("");
      }
    } catch (error) {
      setCepError("Erro ao validar CEP.");
    }
  };

  const handleCupom = async() => {
    
    try {
      // No caso do axios.post, a assinatura é:
      // axios.post(url[, data[, config]])
      // Se você não enviar um corpo, e pular o data, o segundo argumento (config) 
      // será interpretado como o data, o que pode causar problemas.
      const response = await axios.post(
        `/cupom/${formData.cupom}/apply?cartTotal=${totalPrice / 100}`, 
        null,
        { headers: { "Content-Type": "application/json" } }
      )

      setMensagem(response.data.message)
      setNovoTotal(response.data.newTotal)

      console.log(response.data)

      if (response.data.valid === true){
        dispatch(setCupom(formData.cupom))
        setCupomAplicado(true)
        setTipoCupomState(response.data.type)
        dispatch(setDesconto(response.data.discountValue))
        dispatch(setTipoCupom(response.data.type))

        if (response.data.type === 'PERCENT'){
          dispatch(setTotal(response.data.newTotal / 100))
        } else {
          dispatch(setTotal(response.data.newTotal))
        }
        
      } else {
        setCupomAplicado(false)
      }
    } catch (error: any) {
      console.log(error)
    }
    
  }

  const handleCupomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const {name, value} = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const finalizarCompra = async () => {
    // Validações iniciais
    if (cepError || formData.address.length < 9) return;

    if (!user.user) {
      alert("Conecte-se a uma conta para prosseguir com a compra");
      return navigate("/login");
    }

    // Montagem dos dados para a venda
    const vendaDTO = {
      clienteId: user.user?.id,
      produtos: itemsToCheckout
        .filter(item => item.quantidade > 0)
        .map(item => ({
          produtoId: item.id,
          quantidade: item.quantidade,
          nome: item.nome,
          precoUnitario: item.precoEmCentavos / 100,
          imagemUrl: item.imagemUrl,
          weight: item.weight
        })),
      total: totalRedux,
      status: "Pendente",
      metodoPagamento: "",
      statusPagamento: "Pendente",
      enderecoEntrega: formData.address,
      dataVenda: new Date().toISOString(),
      emailCliente: user.user?.email,
      statusEtiqueta: "Pendente"
    };

    try {
      // Criação da venda
      const { data: vendaResponse } = await axios.post(
        `/venda/criar`,
        vendaDTO,
        { headers: { "Content-Type": "application/json" } }
      );

      const peso = vendaResponse.vendaPeso;
      dispatch(setVendaId(vendaResponse.id));
      dispatch(setProdutos(
        itemsToCheckout
          .filter(item => item.quantidade > 0)
          .map(item => ({
            produtoId: item.id,
            id: item.id,
            quantidade: item.quantidade,
            nome: item.nome,
            precoEmCentavos: item.precoEmCentavos,
            imagemUrl: item.imagemUrl,
            weight: item.weight,
            descricao: item.descricao
          }))
      ));
      dispatch(setPreferenceId(vendaResponse.preferenceId));
      dispatch(setPesoTotal(peso));
      console.log("PreferenceId: ", vendaResponse.preferenceId)

      if (!cupomAplicado){
        dispatch(setTotal(totalPrice / 100))
      }

      // Validação do empacotamento
      if (!packagingResult) {
        alert("Erro no cálculo de empacotamento!\nVerifique o console para detalhes.");
        return;
      }

      // Envia o pacote único para o Redux e para o payload do frete
      dispatch(setPackage(packagingResult));

      const freteRequest = {
        toPostalCode: formData.address,
        pacote: packagingResult, // Objeto único
        totalWeight: peso
      };

      const response = await axios.post(
        `/venda/calcularFrete`,
        freteRequest,
        { headers: { "Content-Type": "application/json" } }
      );
      dispatch(setFretes(response.data));
      console.log(response.data)
      navigate("/pagamento");
    } catch (error: any) {
      const backendMsg = error.response?.data?.erro || "Erro ao processar a compra. Tente novamente.";
      alert(backendMsg);
      console.error("Erro ao finalizar compra:", error.response?.data || error.message);
    }
  };

  if (error) {
    return (
      <div className="p-4 text-red-600 text-center flex flex-col bg-red-100 rounded-lg max-w-md mx-auto mt-8">
        ❌ Erro: {error}
        <button 
          onClick={() => window.history.back()}
          className="mt-4 bg-gray-200 cursor-pointer hover:bg-gray-300 px-4 py-2 rounded"
        >
          Voltar ao Carrinho
        </button>
      </div>
    );
  }

  return (
    <div className="mt-10 mb-5 max-w-4xl mx-auto p-4 md:p-6 bg-white rounded-xl shadow-lg">
      <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">Finalizar Compra</h2>
      
      <div className="mb-8">
        <h3 className="text-xl font-semibold text-gray-700 mb-4">Resumo do Pedido</h3>
        
        {itemsToCheckout.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <p className="text-gray-500">Seu carrinho está vazio</p>
          </div>
        ) : (
          <div className="space-y-4">
            {itemsToCheckout.map((item) => (
              <div 
                key={item.id} 
                className="flex flex-col sm:flex-row items-start gap-4 p-4 bg-gray-50 rounded-lg border border-gray-100"
              >
                <div className="w-full sm:w-24 h-24 object-cover rounded-lg shadow-sm">
                  <ProductCarousel images={item.imagemUrl}/>
                </div>
                <div className="flex-1 w-full">
                  <p className="font-medium text-gray-800 mb-1">{item.nome}</p>
                  <div className="flex flex-wrap gap-4 justify-between">
                    <p className="text-sm text-gray-600">
                      Quantidade: <span className="font-medium">{item.quantidade}</span>
                    </p>
                    <p className="text-base font-semibold text-blue-600">
                      {new Intl.NumberFormat("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                      }).format(item.precoEmCentavos / 100)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            
            {novoTotal ? (
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-700">Total:</span>
                <span className="text-2xl font-bold text-green-600">
                  {new Intl.NumberFormat("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  }).format(novoTotal)}
                </span>
              </div>
            </div>
            ) : (
                <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-semibold text-gray-700">Total:</span>
                  <span className="text-2xl font-bold text-green-600">
                    {new Intl.NumberFormat("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    }).format(totalPrice / 100)}
                  </span>
                </div>
              </div>
            )}
            
          </div>
        )}
      </div>

      <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
        <div>
          <label htmlFor="cep" className="block text-sm font-medium text-gray-700 mb-2">
            CEP
          </label>
          <div className="relative">
            <input
              type="text"
              id="cep"
              name="address"
              placeholder="Ex: 00000-000"
              value={formData.address}
              onChange={handleChange}
              className={`w-full px-4 py-3 border ${
                cepError ? "border-red-500" : "border-gray-300"
              } rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all`}
              required
            />
            {cepError && (
              <div className="absolute inset-y-0 right-3 flex items-center pr-3 pointer-events-none">
                <svg className="h-5 w-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
            )}
          </div>
          {cepError && (
            <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {cepError}
            </p>
          )}
        </div>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
          <label htmlFor="cupom" className="block text-sm font-medium text-gray-700">
            Cupom de Desconto
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              id="cupom"
              name="cupom"
              placeholder="Insira seu código"
              value={formData.cupom}
              onChange={handleCupomChange}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-transparent transition"
            />
            <button
              type="button"
              onClick={handleCupom}
              className="px-6 py-2 cursor-pointer bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg shadow-md transition transform hover:scale-105 disabled:opacity-50"
              disabled={!formData.cupom.trim()}
            >
              Adicionar
            </button>
          </div>
          {/* Mensagem de erro ou sucesso */}
          {mensagem && (
            <p
              className={`
                text-sm font-medium 
                ${cupomAplicado ? 'text-green-700' : 'text-red-600'}
                bg-opacity-20 p-2 rounded
                ${cupomAplicado ? 'bg-green-100' : 'bg-red-100'}
              `}
            >
              {mensagem}
            </p>
          )}
          {/* Indicador de desconto aplicado */}
          {cupomAplicado && tipoCupomState === 'PERCENT' && (
            <div className="flex items-center text-green-800 font-semibold text-sm">
              <svg
                className="w-5 h-5 mr-1"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927C9.432 2.202 10.568 2.202 10.951 2.927l1.286 2.598a1 1 0 00.753.547l2.866.416c.82.119 1.147 1.127.554 1.706l-2.074 2.022a1 1 0 00-.287.885l.49 2.854c.14.816-.716 1.434-1.447 1.05L10 13.347l-2.568 1.35c-.731.384-1.587-.234-1.447-1.05l.49-2.854a1 1 0 00-.287-.885L4.114 7.178c-.593-.579-.266-1.587.554-1.706l2.866-.416a1 1 0 00.753-.547L9.049 2.927z" />
              </svg>
              Você ganhou {desconto}% de desconto!
            </div>
          )}

          {cupomAplicado && tipoCupomState === 'FIXED' && (
            <div className="flex items-center text-green-800 font-semibold text-sm">
              <svg
                className="w-5 h-5 mr-1"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927C9.432 2.202 10.568 2.202 10.951 2.927l1.286 2.598a1 1 0 00.753.547l2.866.416c.82.119 1.147 1.127.554 1.706l-2.074 2.022a1 1 0 00-.287.885l.49 2.854c.14.816-.716 1.434-1.447 1.05L10 13.347l-2.568 1.35c-.731.384-1.587-.234-1.447-1.05l.49-2.854a1 1 0 00-.287-.885L4.114 7.178c-.593-.579-.266-1.587.554-1.706l2.866-.416a1 1 0 00.753-.547L9.049 2.927z" />
              </svg>
              Você ganhou R$ {desconto.toFixed(2).replace('.', ',')} de desconto!
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={finalizarCompra}
          className="w-full cursor-pointer md:w-auto px-8 py-3.5 text-lg font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-md transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50"
        >
          Continuar Compra
        </button>
      </form>
    </div>
  );
};

export default Compra;
