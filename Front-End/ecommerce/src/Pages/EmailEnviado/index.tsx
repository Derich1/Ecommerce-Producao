import { useForm } from "react-hook-form";
import { RootState } from "../../Redux/store";
import { useSelector } from "react-redux";
import axios from "axios";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

type FormData = {
  codigo: string;
};

export const EmailEnviado = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>();

  const emailRecuperacao = useSelector(
    (state: RootState) => state.recuperacao.email
  );
  const [mensagemBackend, setMensagemBackend] = useState("");
  const navigate = useNavigate();

  const onSubmit = async (data: FormData) => {
    const validarCodigoRequestDTO = {
      email: emailRecuperacao,
      codigo: data.codigo,
    };
    try {
      const response = await axios.post(
        "/cliente/validarCodigo",
        validarCodigoRequestDTO
      );
      setMensagemBackend(response.data);
      navigate("/alterarSenha");
    } catch (error: any) {
      setMensagemBackend(error.response.data);
      console.log(error.response.data);
      console.log(error.response);
    }
  };

  return (
    <div className="flex items-center justify-center mt-10 px-4">
      <div className="bg-white shadow-lg rounded-2xl p-8 max-w-md w-full text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">
          Verifique seu e-mail
        </h1>
        <p className="text-gray-700 mb-4">
          Enviamos um código de recuperação para o e-mail informado.
          <br />
          Digite-o abaixo para redefinir sua senha.
        </p>
        <p className="text-sm text-gray-500 mb-6">
          O código expira em{" "}
          <span className="font-medium text-red-600">10 minutos</span>.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <input
            type="text"
            maxLength={8}
            placeholder="Digite o código (ex: 123456)"
            {...register("codigo", {
              required: "O código é obrigatório",
              pattern: {
                value: /^[0-9]{8}$/,
                message: "O código deve ter 8 dígitos numéricos",
              },
            })}
            className="border rounded-md px-4 py-2 text-center text-lg tracking-widest outline-none focus:ring-2 focus:ring-blue-400"
          />
          {errors.codigo && (
            <span className="text-red-500 text-sm">
              {errors.codigo.message}
            </span>
          )}

          <button
            type="submit"
            className="bg-rose-400 cursor-pointer text-white py-2 rounded-md hover:bg-rose-500 transition"
          >
            Confirmar código
          </button>
        </form>
        {mensagemBackend && (
          <p className="mt-4 text-center text-sm text-red-600">
            {mensagemBackend}
          </p>
        )}
      </div>
    </div>
  );
};
