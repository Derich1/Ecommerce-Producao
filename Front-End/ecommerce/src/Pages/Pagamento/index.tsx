import React, { useEffect, useRef, useState } from "react";
import { postCredit } from "./postCredit"; // Função para processar cartão
import { useSelector } from "react-redux";
import { RootState } from "../../Redux/store";
import { useNavigate } from "react-router-dom";
import PixPaymentForm from "./pix"; // Componente para PIX
import { setFreteSelecionado } from "../../Redux/freteSlice";
import { useDispatch } from "react-redux";
import axios from "axios";
import { toast } from "react-toastify";
import { clearCart } from "../../Redux/cartSlice";
import { CardPayment, initMercadoPago } from "@mercadopago/sdk-react";

declare global {
  interface Window {
    MercadoPago: any;
    MP_DEVICE_SESSION_ID?: string;
  }
}

// Logradouro é Rua
interface Endereco {
  cep: string;
  logradouro: string;
  bairro: string;
  cidade: string;
  estado: string;
  numero: string;
  complemento?: string;
}

type InitialPaymentType = 'card' | 'pix' | undefined;

const Pagamento: React.FC = () => {

  const [endereco, setEndereco] = useState<Endereco>({
    cep: "",
    logradouro: "",
    bairro: "",
    cidade: "",
    estado: "",
    numero: "",
    complemento: ""
  });

  const navigate = useNavigate();
  const packages = useSelector((state: RootState) => state.package.package)
  const vendaId = useSelector((state: RootState) => state.venda.vendaId);
  const mercadoPagoTeste = import.meta.env.VITE_MERCADOPAGO;
  
  if (!packages) return

  const fretes = useSelector((state: RootState) => state.frete.fretes)
    .filter(frete => {
      if (frete.error) return false;
      
      return true;
  });

  const freteSelecionado = useSelector((state: RootState) => state.frete.freteSelecionado);
  const dispatch = useDispatch()  
  const cep = useSelector((state: RootState) => state.endereco.cep)
  const usuario = useSelector((state: RootState) => state.user.user)
  const produtos = useSelector((state: RootState) => state.venda.produtos)
  const totalVenda = Number(useSelector((state: RootState) => state.venda.total) || 0)
  const valorFrete = Number(freteSelecionado?.price) || 0
  const totalComFrete = Math.round((totalVenda + valorFrete) * 100) / 100; 
  const [loading, setLoading] = useState<boolean>(true);
  const [, setSelectedInstallment] = useState<{ parcelas: string; valorTotal: string } | null>(null);
  const selectedInstallmentRef = useRef<{ parcelas: string; valorTotal: string } | null>(null);
  const [initialPaymentType, setInitialPaymentType] = useState<InitialPaymentType>(undefined)
  const [_error, setError] = useState<string | null>(null)

  // "Produto A (Quantidade: 2), Produto B (Quantidade: 1), Produto C (Quantidade: 5)"
  const description = produtos.map(produto => `${produto.nome} (Quantidade: ${produto.quantidade})`).join(', ');
  
  const selecionarFrete = (frete: any) => {
    dispatch(setFreteSelecionado(frete));
  };

  useEffect(() => {
    buscarEndereco(cep)
  }, []);

  const handleSelectCardPayment = async () => {
    if (!freteSelecionado) {
      toast.error("Selecione frete");
      return;
    }
    if (!endereco.numero) {
      toast.error("Preencha o número");
      return;
    }
  
    try {
      // Inicializa apenas quando o usuário selecionar cartão
      initMercadoPago(mercadoPagoTeste);
      setInitialPaymentType('card');
    } catch (error) {
      console.error("Falha ao inicializar MercadoPago:", error);
    }
  };

  const buscarEndereco = async (cep: string) => {
    try {
      const response = await axios.get(`https://viacep.com.br/ws/${cep}/json/`);
      
      if (response.data.erro) {
        console.error("CEP não encontrado");
        return;
      }

      setEndereco((prev) => ({
        ...prev,
        cep: response.data.cep,
        logradouro: response.data.logradouro,
        bairro: response.data.bairro,
        cidade: response.data.localidade,
        estado: response.data.uf,
      }));
    } catch (error) {
      console.error("Erro ao buscar o CEP:", error);
    }
  }

  
  useEffect(() => {
    const installmentsElement = document.getElementById("form-checkout__installments") as HTMLSelectElement;
    if (!installmentsElement) return;
    
    const handleChange = () => {
      const selectedOption = installmentsElement.options[installmentsElement.selectedIndex]?.text;
      
      const match = selectedOption?.match(/(\d+) parcelas? de .* \(R\$ ([\d,.]+)\)/);
      if (match) {
        const numParcelas = match[1]; // Número de parcelas
        const valorTotalStr = match[2]; // Valor total como string

        setSelectedInstallment({
          parcelas: numParcelas,
          valorTotal: valorTotalStr,
        });
      }
    };
    
    installmentsElement.addEventListener("change", function () {
      const selectedOption = installmentsElement.options[installmentsElement.selectedIndex]?.text;
    
      const match = selectedOption.match(/(\d+) parcelas? de .* \(R\$ ([\d,.]+)\)/);
    
      if (match) {
        const numParcelas = match[1]; // Número de parcelas
        const valorTotal = match[2]; // Valor total
    
        const installmentData = { parcelas: numParcelas, valorTotal: valorTotal };
    
        // Atualiza o state
        setSelectedInstallment(installmentData);
    
        // Atualiza o ref para garantir o valor atualizado
        selectedInstallmentRef.current = installmentData;
      }
    });
    
    
    return () => {
      installmentsElement.removeEventListener("change", handleChange);
    };
  }, [mercadoPagoTeste]);

  const handleSubmit = async (data: any) => {
          
    if (!freteSelecionado) {
      toast.error("Por favor, selecione uma opção de frete");
      return;
    }

    const deviceSessionId = window.MP_DEVICE_SESSION_ID;
    console.log("device id " + deviceSessionId)

    let status = "";
    try {
      const response = await postCredit(
        data.token,
        data.issuer_id,
        data.paymentMethodId,
        totalComFrete,
        data.installments,
        description,
        {
          email: data.payer.email,
          identification: {
            type: data.payer.identification.type,
            number: data.payer.identification.number,
          },
        },
        vendaId,
      )
      status = response.data.status;
  
      const entregaRequest = {
        toPostalCode: cep,
        toName: usuario?.nome,
        toPhone: usuario?.telefone,
        toAddress: endereco.logradouro,
        toCity: endereco.cidade,
        toDocument: usuario?.numeroDocumento,
        toNumber: endereco.numero,
        toDistrict: endereco.bairro,
        toComplemento: endereco.complemento,
        receipt: true,
        ownHand: false,
        reverse: false,
        nonCommercial: false,
        insuranceValue: 1,
        service: freteSelecionado?.id,
        productName: produtos.map(p => p.nome),
        productQuantity: produtos.map(p => p.quantidade),
        productUnitaryValue: produtos.map(p => p.precoEmCentavos),
        volume: {
          height: packages.height,
          width: packages.width,
          length: packages.length,
          weight: packages.weight
        },
        vendaId: vendaId
      };
      console.log("Dados do cartão:", data);
      await axios.post(`/venda/inserirFrete`, entregaRequest);
      dispatch(clearCart());
      navigate(`/status/${status}`);
    } catch (error) {
      console.log("Dados do cartão:", data);
      navigate(`/status/${status}`);
      console.error("Erro no pagamento:", error);
    }
  }

  // Handler genérico para alteração dos campos (exceto número)
  const handleEnderecoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEndereco((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleNumeroChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const valor = event.target.value;
    if (/^\d*$/.test(valor)) { // Permite apenas números
      setEndereco((prev) => ({
        ...prev,
        numero: valor
      }));
    }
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
                  onChange={handleNumeroChange}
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
            {fretes.map((frete) => (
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
                      <p className="text-base font-bold text-blue-600">R$ {frete.price}</p>
                    </div>
                    {frete.delivery_range && frete.delivery_range.min && frete.delivery_range.max && (
                      <p className="text-sm text-gray-500">
                        Estimativa de entrega: {frete.delivery_range.min} - {frete.delivery_range.max} dias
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

        {/* Seleção de Pagamento */}
        <div className="bg-white p-6 rounded-xl shadow-sm">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Pagamento</h2>
          <div className="grid grid-cols-2 gap-2 mb-8">
            <button onClick={handleSelectCardPayment}
              className={initialPaymentType==='card'? 'btn-selected':'btn'}>
              Cartão
            </button>
            <button onClick={() => {
                  if (!freteSelecionado) { toast.error("Selecione frete"); return; }
                  if (!endereco.numero) { toast.error("Preencha o número"); return; }
                  setInitialPaymentType('pix');
                }
              }
              className={initialPaymentType==='pix'? 'btn-selected':'btn'}>
              PIX
            </button>
          </div>

          {/* Renderiza o formulário de pagamento de acordo com o método selecionado */}
          {initialPaymentType === "pix" ? (
            <PixPaymentForm />
          ) : (
            <CardPayment
              initialization={{ amount: totalComFrete }}
              onSubmit={handleSubmit}
              onError={(err) => setError(err.message)}
            />
              )}
        </div>
      </div>
    </div>
  </div>
  );
};

export default Pagamento;
