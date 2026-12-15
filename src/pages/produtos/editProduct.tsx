import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { firestore } from "../../../firebase/app_firebase";
import { doc, updateDoc } from "firebase/firestore";

interface Produto {
  nome: string;
  valor_compra: number;
  valor_venda: number;
  estoque: number;
}

interface ProdutoComId extends Produto {
  id: string;
}

interface EditProductProps {
  data: ProdutoComId | null;
  set: (data: ProdutoComId | null) => void;
}

export default function EditProduct({ data, set }: EditProductProps) {
  const { register, setValue } = useForm({
    defaultValues: {
      nome: "",
      "valor-compra": 0,
      "valor-venda": 0,
      estoque: 0,
    },
  });

  useEffect(() => {
    if (data) {
      setValue("nome", data.nome);
      setValue("valor-compra", data.valor_compra);
      setValue("valor-venda", data.valor_venda);
      setValue("estoque", data.estoque);
    } else {
      setValue("nome", "");
      setValue("valor-compra", 0);
      setValue("valor-venda", 0);
      setValue("estoque", 0);
    }
  }, [data, setValue]);

  const update = async (productData: Produto, id: string) => {
    const productRef = doc(firestore, "produtos", id);
    await updateDoc(productRef, { ...productData }).then(() => {
      alert("Dados atualizados com sucesso!");
      document.querySelector(".edit-product-modal")?.removeAttribute("open");
      set(null);
      window.location.reload();
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    const obj: Produto = {
      nome: formData.get("nome") as string,
      valor_compra: Number(formData.get("valor-compra")) as number,
      valor_venda: Number(formData.get("valor-venda")) as number,
      estoque: Number(formData.get("estoque")) as number,
    };
    if (!data) return;
    update(obj, data.id);
  };

  return (
    <div className="modal edit-product-modal bg-white">
      <header className="bg-blue-900 text-white p-3 flex items-center justify-between mb-4">
        <h1 className="md:text-2xl font-bold flex items-center justify-between gap-2 w-full">
          Editar - {data?.nome.toUpperCase()}
          <FontAwesomeIcon
            icon={faXmark}
            onClick={() => {
              document
                .querySelector(".edit-product-modal")
                ?.removeAttribute("open");
              set(null);
            }}
          />
        </h1>
      </header>
      <div className="p-4 bg-white rounded-md shadow-md h-full">
        {data && (
          <form
            className="flex flex-col gap-4 max-w-300"
            onSubmit={handleSubmit}
          >
            <div className="flex flex-col gap-1">
              <label htmlFor="nome" className="font-medium">
                Nome:
              </label>
              <input
                type="text"
                id="nome"
                {...register("nome")}
                className="border border-gray-300 rounded-md p-2"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="valor-compra" className="font-medium">
                Valor compra:
              </label>
              <input
                type="number"
                id="valor-compra"
                {...register("valor-compra")}
                className="border border-gray-300 rounded-md p-2"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="valor-venda" className="font-medium">
                Valor venda:
              </label>
              <input
                type="number"
                id="valor-venda"
                {...register("valor-venda")}
                className="border border-gray-300 rounded-md p-2"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="estoque" className="font-medium">
                Estoque:
              </label>
              <input
                type="number"
                id="estoque"
                {...register("estoque")}
                className="border border-gray-300 rounded-md p-2"
              />
            </div>
            <button
              type="submit"
              className="bg-blue-500 text-white font-medium py-2 px-4 rounded-md text-sm shadow-sm w-fit self-end"
            >
              {" "}
              Salvar
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
