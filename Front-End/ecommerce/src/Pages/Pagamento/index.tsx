import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { RootState } from "../../Redux/store";
import { setFreteSelecionado } from "../../Redux/freteSlice";
import { useDispatch } from "react-redux";
import axios from "axios";
import { Elements } from '@stripe/react-stripe-js'
import { loadStripe } from "@stripe/stripe-js";
import CheckoutForm from "./checkoutform";
import { setEndereco } from "../../Redux/enderecoSlice";
import { setClienteSecret } from "../../Redux/pagamentoSlice";
import { toast } from "react-toastify";
import Pix from "./pix";
import frete from "../../../public/delivery_709790.png"

interface CreatePaymentResponse { clientSecret: string; }

const Pagamento: React.FC = () => {
  
  const [clientSecret, setClientSecret] = useState("")
  const stripePromise = loadStripe(import.meta.env.VITE_STRIPE)
  const endereco = useSelector((state: RootState) => state.endereco);
  const [metodoPagamento, setMetodoPagamento] = useState("")
  const vendaId = useSelector((state: RootState) => state.venda.vendaId)

  const fretes = useSelector((state: RootState) => state.frete.fretes);
  const fretesFiltrados = endereco.cidade === "Jundiaí"
  ? [{
      id: 1000,
      name: "Frete Grátis para Jundiaí",
      price: 0,
      delivery_range: {
        min: 1,
        max: 2,
      },
      company: {
        name: "Entrega Local",
        picture: frete // substitua se quiser exibir um logo
      },
    }]
  : fretes.filter(frete => !frete.error);


  const freteSelecionado = useSelector((state: RootState) => state.frete.freteSelecionado);
  const dispatch = useDispatch()  
  const cep = useSelector((state: RootState) => state.endereco.cep)
  const produtos = useSelector((state: RootState) => state.venda.produtos)
  const totalVenda = Number(useSelector((state: RootState) => state.venda.total) || 0)
  const valorFrete = Number(freteSelecionado?.price) || 0
  const totalComFrete = Math.round((totalVenda + valorFrete) * 100) / 100; 
  const totalComFreteEmCentavos = Math.round(totalComFrete * 100)
  const [loading, setLoading] = useState<boolean>(true);

  const selecionarFrete = (frete: any) => {
    dispatch(setFreteSelecionado(frete));
  };

  useEffect(() => {
    buscarEndereco(cep)
  }, []);

  useEffect(() => {

    const criarIntencaoPagamento = async () => {
      const vendaDTO = {
        vendaId,
        total: totalComFrete,
        amount: totalComFreteEmCentavos
      };
      try {
        const response = await axios.post<CreatePaymentResponse>(
          "/venda/criarIntencaoPagamento",
          vendaDTO,
          {headers: {"Content-Type": "application/json"}}
        );

        setClientSecret(response.data.clientSecret);
        setClienteSecret(response.data.clientSecret)
      } catch (error) {
        console.error("Erro ao criar pagamento:", error);
      }
    };

    criarIntencaoPagamento()
  }, [freteSelecionado]);

  const buscarEndereco = async (cep: string) => {
    try {
      const response = await axios.get(`https://viacep.com.br/ws/${cep}/json/`);
      
      if (response.data.erro) {
        console.error("CEP não encontrado");
        return;
      }

      dispatch(setEndereco({
        cep: response.data.cep,
        logradouro: response.data.logradouro,
        bairro: response.data.bairro,
        cidade: response.data.localidade,
        estado: response.data.uf
      }));
    } catch (error) {
      console.error("Erro ao buscar o CEP:", error);
    }
  }

  const handleEnderecoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    dispatch(setEndereco({ [name]: value }));
  };

  useEffect(() => {
    if (produtos && produtos.length > 0) {
      setLoading(false);
    }
  }, [produtos]);

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      {/* Seção de Endereço e Frete */}
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Endereço de entrega</h2>
            <form className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium text-gray-700">CEP</label>
              <input
                type="text"
                name="cep"
                readOnly
                placeholder="00000-000"
                value={endereco.cep}
                onChange={handleEnderecoChange}
                className="w-full px-4 py-3 border cursor-not-allowed border-gray-300 rounded-lg bg-gray-100 text-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Estado</label>
                <input
                  type="text"
                  name="estado"
                  readOnly
                  value={endereco.estado}
                  onChange={handleEnderecoChange}
                  className="w-full px-4 py-3 border cursor-not-allowed border-gray-300 rounded-lg bg-gray-100 text-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Cidade</label>
                <input
                  type="text"
                  name="cidade"
                  readOnly
                  value={endereco.cidade}
                  onChange={handleEnderecoChange}
                  className="w-full px-4 py-3 border cursor-not-allowed border-gray-300 rounded-lg bg-gray-100 text-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium text-gray-700">Bairro</label>
                <input
                  type="text"
                  name="bairro"
                  readOnly
                  value={endereco.bairro}
                  onChange={handleEnderecoChange}
                  className="w-full px-4 py-3 border cursor-not-allowed border-gray-300 rounded-lg bg-gray-100 text-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Rua</label>
                <input
                  type="text"
                  name="logradouro"
                  readOnly
                  value={endereco.logradouro}
                  onChange={handleEnderecoChange}
                  className="w-full px-4 py-3 border cursor-not-allowed border-gray-300 rounded-lg bg-gray-100 text-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Número</label>
                <input
                  type="text"
                  name="numero"
                  value={endereco.numero}
                  onChange={handleEnderecoChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">Complemento</label>
                <input
                  type="text"
                  name="complemento"
                  value={endereco.complemento}
                  onChange={handleEnderecoChange}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-blue-500"
                />
              </div>
          </form>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Opções de Frete</h2>
          <div className="space-y-4">
            {fretesFiltrados.map((frete) => (
              <div
                key={frete.id}
                onClick={() => selecionarFrete(frete)}
                className={`
                  p-4 cursor-pointer rounded-lg border-2 transition-all
                  ${freteSelecionado?.id === frete.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-200'}
                `}
              >
                <div className="flex items-center gap-4">
                  <img src={frete.company.picture} alt={frete.company.name} className="w-14 h-14 object-contain rounded-lg" />
                  <div className="flex-1">
                    <div className="flex flex-col justify-between items-start">
                      <h3 className="font-semibold text-gray-800">{frete.name}</h3>
                      <p className="text-base font-bold text-blue-600">
                        {frete.price !== 0 && `R$ ${frete.price}`}
                      </p>
                    </div>
                    {frete.delivery_range && frete.delivery_range.min && frete.delivery_range.max && frete.delivery_range.min !== frete.delivery_range.max && (
                      <p className="text-sm text-gray-500">
                        Estimativa de entrega: {frete.delivery_range.min + 1} - {frete.delivery_range.max + 1} dias úteis
                      </p>
                    )}
                    {frete.delivery_range && frete.delivery_range.min && frete.delivery_range.max && frete.delivery_range.min === frete.delivery_range.max && (
                      <p className="text-sm text-gray-500">
                        Estimativa de entrega: {frete.delivery_range.min + 1} dias úteis
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Container para Produtos e Seleção de Pagamento lado a lado */}
      <div className="grid lg:grid-cols-2 gap-8">
        {/* Lista de Produtos */}
        <div className="bg-white p-4 sm:p-6 rounded-xl shadow-sm">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 sm:mb-6 text-center">Produtos na sacola</h2>
          <div className="space-y-3 sm:space-y-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : (
              produtos.map((p) => (
                <div key={p.id} className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 bg-gray-50 rounded-lg">
                  <div className="flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20">
                    <img src={p.imagemUrl} alt={p.nome} className="w-full h-full object-contain rounded-lg" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-800">{p.nome}</h3>
                    <div className="flex justify-between items-center mt-2">
                      <span className="text-sm text-gray-500">
                        Quantidade: {p.quantidade}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-500">Subtotal:</span>
                        <span className="text-sm text-gray-500">
                          {new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL'
                          }).format((p.quantidade * p.precoEmCentavos) / 100)}
                        </span>
                      </div>
                      <span className="font-medium text-gray-700">
                        {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL'
                        }).format(p.precoEmCentavos / 100)}
                      </span>
                    </div>
                </div>
                </div>
              ))
            )}
            </div>
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex justify-between items-center">
              <span className="text-xl font-bold text-gray-800">Frete:</span>
              <span className="text-2xl font-bold text-green-600">
                  {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL'
                        }).format(valorFrete)}
                </span>
                </div>
                <div className="flex justify-between mt-2 items-center">
                <span className="text-xl font-bold text-gray-800">Total:</span>
                <span className="text-2xl font-bold text-green-600">
                  {new Intl.NumberFormat('pt-BR', {
                          style: 'currency',
                          currency: 'BRL'
                        }).format(totalComFrete)}
                </span>
                </div>
            </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Pagamento</h2>
          <div className="grid grid-cols-2 gap-2 mb-8">
            <button onClick={() => {
                  if (!freteSelecionado) { toast.error("Selecione frete"); return; }
                  if (!endereco.numero) { toast.error("Preencha o número"); return; }
                  setMetodoPagamento('card');
                }}
                className={metodoPagamento==='card'? 'btn-selected':'btn'}>
                Cartão de crédito
            </button>
            <button onClick={() => {
                  if (!freteSelecionado) { toast.error("Selecione frete"); return; }
                  if (!endereco.numero) { toast.error("Preencha o número"); return; }
                  setMetodoPagamento('pix');
                }
              }
              className={metodoPagamento==='pix'? 'btn-selected':'btn'}>
              Pix
            </button>
          </div>
        
          {metodoPagamento === "pix" && (
            <Pix />
          )}
        
        <div className="grid place-items-center gap-2 mb-8">
        {clientSecret && freteSelecionado && metodoPagamento === 'card' && (
          <Elements stripe={stripePromise} options={{ clientSecret }}>
            <CheckoutForm />
          </Elements>
        )}
        </div>
      </div>
        
    </div>
  </div>
  </div>
  );
};

export default Pagamento;
