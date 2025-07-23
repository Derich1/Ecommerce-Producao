import axios from "axios";
import { useForm } from "react-hook-form";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setEmailRecuperacao } from "../../Redux/recuperacaoSlice";
import { useState } from "react";

type FormData = {
  email: string;
};

export const EsqueceuSenha = () => {
  // register()	Conecta inputs ao React Hook Form
  // handleSubmit(fn) Lida com o submit do formulário, e executa fn(data) com os dados validados
  // ✅ Pouco código
  // ✅ Rápido e eficiente
  // ✅ Sem necessidade de useState para cada campo
  // ✅ Validação embutida e fácil de estender
  const { register, handleSubmit } = useForm<FormData>();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loading, setLoading] = useState<boolean>(false);

  const handleEsqueceuSenha = async (data: FormData) => {
    setLoading(true);
    try {
      const response = await axios.post("/cliente/esqueceuSenha", {
        email: data.email,
      });
      console.log(response.data);
      dispatch(setEmailRecuperacao(data.email));
      navigate("/emailEnviado");
    } catch (error: any) {
      console.log("Erro recebido: ", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(handleEsqueceuSenha)}
      className="max-w-md mx-auto mt-10 p-6 bg-white shadow-md rounded-xl space-y-4"
    >
      <p className="text-gray-700 font-medium">Digite seu email:</p>

      <input
        type="text"
        placeholder="email@email.com"
        {...register("email", { required: true })}
        className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
      {loading ? (
        <div className="flex justify-center items-center">
          <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-500 border-t-transparent"></div>
        </div>
      ) : (
        <button
          type="submit"
          className="w-full cursor-pointer bg-rose-400 text-white py-2 rounded-md hover:bg-rose-500 transition"
        >
          Recuperar senha
        </button>
      )}
    </form>
  );
};
