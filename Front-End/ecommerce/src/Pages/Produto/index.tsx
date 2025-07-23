import axios from "axios";
import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { addItemToCart } from "../../Redux/cartSlice";
import { MdOutlineFavoriteBorder, MdFavorite } from "react-icons/md";
import { jwtDecode } from "jwt-decode";
import { useSelector } from "react-redux";
import { RootState } from "../../Redux/store";
import { canAddToCart } from "../../Hooks/addToCart";
import { useHandleBuyNow } from "../../Hooks/buyNow";
import { toast } from "react-toastify";
import ProductCarousel from "../../Components/ProductCarousel";

type Product = {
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
  isFavorited?: boolean;
  descricao: string;
  estoque: number;
};

export default function Produto() {
  const { id } = useParams(); // Obtém o id do produto a partir da URL
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state: RootState) => state.user);
  const currentQuantity = useSelector(
    (state: RootState) => state.cart.items.find((p) => p.id === id)?.quantidade
  );
  const handleBuyNow = useHandleBuyNow();
  const [favoritos, setFavoritos] = useState<Product[]>(() => {
    const storedFavoritos = localStorage.getItem("favoritos");
    return storedFavoritos ? JSON.parse(storedFavoritos) : [];
  });

  const token = localStorage.getItem("token");
  let email = "";

  if (token) {
    const decoded: any = jwtDecode(token);
    email = decoded.sub; // o campo de email está no .sub do token
  }

  // Estado para armazenar o produto
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // non-null assertion, dizendo para typescript que tem certeza de que não é null.
  const [selectedImage, setSelectedImage] = useState<string>("");

  const imageRef = useRef<HTMLImageElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } =
      e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;

    if (imageRef.current) {
      imageRef.current.style.transformOrigin = `${x}% ${y}%`;
    }
  };

  const handleMouseLeave = () => {
    if (imageRef.current) {
      imageRef.current.style.transformOrigin = "center center";
    }
  };

  const fetchProduct = async () => {
    try {
      const response = await axios.get<Product>(`/produto/${id}`);
      setProduct(response.data);
      console.log(response.data);
      setLoading(false);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  // Função para adicionar/remover dos favoritos
  const handleAddFavorite = async (product: Product) => {
    if (!token) return;

    try {
      if (product.isFavorited) {
        await axios.delete(`/cliente/favoritos`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          data: { email, produtoId: product.id },
        });
      } else {
        await axios.post(
          `/cliente/favoritos`,
          { email, produtoId: product.id },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      }

      // Atualiza a lista de favoritos e o estado do produto
      const updatedFavoritos = favoritos.map((p) =>
        p.id === product.id ? { ...p, isFavorited: !p.isFavorited } : p
      );

      // Se o produto não estiver nos favoritos, adiciona ele
      if (!updatedFavoritos.some((p) => p.id === product.id)) {
        updatedFavoritos.push({ ...product, isFavorited: true });
      }

      setFavoritos(updatedFavoritos);
      localStorage.setItem("favoritos", JSON.stringify(updatedFavoritos));
    } catch (err) {
      console.error("Erro ao alterar favorito:", err);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

  useEffect(() => {
    if (product?.imagemUrl?.length) {
      setSelectedImage(product.imagemUrl[0]);
    }
  }, [product]);

  // Exibição do componente
  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
      </div>
    );
  }
  if (error) return <p>Erro: {error}</p>;

  if (!product) return <p>Produto não encontrado.</p>;

  const handleAddToCart = (product: Product) => {
    if (!user.user) {
      alert("Conecte-se a uma conta para adicionar item ao carrinho");
      navigate("/login");
      return;
    }

    const quantity = currentQuantity || 0;

    if (canAddToCart(product, quantity)) {
      dispatch(
        addItemToCart({
          id: product.id,
          nome: product.nome,
          precoEmCentavos: product.precoEmCentavos,
          quantidade: 1,
          imagemUrl: product.imagemUrl,
          weight: product.weight,
          estoque: product.estoque,
          width: product.width,
          height: product.height,
          length: product.length,
          descricao: product.descricao,
        })
      );
      toast.success("Produto adicionado ao carrinho");
    } else {
      toast.error("Estoque insuficiente para adicionar este item.");
    }
  };

  // Verifica se o produto está favoritado
  const isFavorited = favoritos.some(
    (p) => p.id === product.id && p.isFavorited
  );

  return (
    <div className="flex flex-col min-h-4/5">
      <div className="flex-grow max-w-4xl mx-auto p-4 w-full">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          {/* Gallery: Thumbnails + Main Image */}
          <div className="w-full lg:w-1/2 flex gap-4">
            {/* Thumbnails */}
            <div className="flex flex-col space-y-2">
              {/* Primeiro parâmetro(url): elemento atual do array, no caso a url da foto
                  Segundo parâmetro(idx): posição do item no array, ou seja, índice
              */}
              {product.imagemUrl.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt={`Thumbnail ${idx + 1}`}
                  onClick={() => setSelectedImage(url)}
                  className={`w-20 h-20 object-cover cursor-pointer rounded-md border-2 transition-colors duration-200 ${
                    selectedImage === url
                      ? "border-blue-500"
                      : "border-gray-200 hover:border-gray-400"
                  }
                  `}
                />
              ))}
            </div>

            {/* Selected Main Image with Zoom on Hover */}
            <div
              className="flex-1 overflow-hidden rounded-lg"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              {selectedImage && (
                <img
                  ref={imageRef}
                  src={selectedImage}
                  alt="Imagem ampliada"
                  className="w-full h-full object-contain transform transition-transform duration-300 hover:scale-185"
                />
              )}
            </div>
          </div>

          {/* Informações do produto */}
          <div className="w-full lg:w-1/2 flex flex-col gap-4">
            <h1 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-2">
              {product.nome}
            </h1>

            <div className="mt-4">
              <p className="text-3xl lg:text-4xl font-extrabold text-rose-300">
                {new Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }).format(product.precoEmCentavos / 100)}
              </p>
            </div>

            {/* Ações mobile */}
            <div className="lg:hidden flex flex-col gap-3 mt-6">
              <div className="flex justify-between items-center">
                <button
                  className={`p-2 rounded-full ${
                    isFavorited ? "text-red-500" : "text-gray-500"
                  } hover:bg-gray-100 transition-colors`}
                  onClick={() => handleAddFavorite(product)}
                >
                  {isFavorited ? (
                    <MdFavorite size={32} />
                  ) : (
                    <MdOutlineFavoriteBorder size={32} />
                  )}
                </button>

                <div className="flex gap-3 flex-1 justify-end">
                  {product.estoque > 0 ? (
                    <>
                      <button
                        className="flex-1 cursor-pointer bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors text-sm font-semibold"
                        onClick={() => handleAddToCart(product)}
                      >
                        Adicionar ao carrinho
                      </button>
                      <button
                        onClick={() => handleBuyNow(product)}
                        className="flex-1 cursor-pointer bg-green-500 text-white px-6 py-3 rounded-lg hover:bg-green-600 transition-colors text-sm font-semibold"
                      >
                        Comprar agora
                      </button>
                    </>
                  ) : (
                    <button
                      className="flex-1 cursor-not-allowed bg-gray-400 text-white px-6 py-3 rounded-lg text-sm font-semibold"
                      disabled
                    >
                      Esgotado
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ações desktop */}
      <div className="bg-white border-t border-gray-200 p-4 shadow-lg">
        <div className="max-w-4xl mx-auto w-full">
          <div className="hidden lg:flex items-center justify-end gap-4">
            <button
              className={`p-2 rounded-full cursor-pointer ${
                isFavorited ? "text-red-500" : "text-gray-500"
              } hover:bg-gray-100 transition-colors`}
              onClick={() => handleAddFavorite(product)}
            >
              {isFavorited ? (
                <MdFavorite size={32} />
              ) : (
                <MdOutlineFavoriteBorder size={32} />
              )}
            </button>

            {product.estoque > 0 ? (
              <>
                <button
                  className="bg-blue-500 cursor-pointer text-white px-8 py-3 rounded-lg hover:bg-blue-600 transition-colors text-base font-semibold"
                  onClick={() => handleAddToCart(product)}
                >
                  Adicionar ao carrinho
                </button>
                <button
                  onClick={() => handleBuyNow(product)}
                  className="bg-green-500 cursor-pointer text-white px-8 py-3 rounded-lg hover:bg-green-600 transition-colors text-base font-semibold"
                >
                  Comprar agora
                </button>
              </>
            ) : (
              <button
                className="bg-gray-400 cursor-not-allowed text-white px-8 py-3 rounded-lg text-base font-semibold"
                disabled
              >
                Produto esgotado
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
