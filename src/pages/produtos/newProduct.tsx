import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { firestore } from "../../../firebase/app_firebase";
import { addDoc, collection } from "firebase/firestore";

interface Produto {
  nome: string;
  valor_compra: number;
  valor_venda: number;
  estoque: number;
}

export default function NewProduct() {
  const post = async (productData: Produto) => {

    console.log(productData);
    const productsCollectionRef = collection(firestore, "produtos");
    await addDoc(productsCollectionRef, productData).then(() => {
      alert("Produto adicionado no banco de dados!");
      window.location.reload();
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    let safe = true;
    for (const key of formData.keys()) {
      const value = formData.get(`${key}`) as string;
      if (value.length === 0 || null) {
        safe = !safe
      }
    }

    if (formData.get("nome") === null || formData.get("valor-compra") === null || formData.get("valor-venda") === null || formData.get("estoque") === null) {
      return alert("Preencha os dados corretamente!");
    }

    if (safe === false) {
      return alert("Preencha os dados corretamente!");
    }

    const obj: Produto = {
      nome: formData.get("nome") as string,
      valor_compra: Number(formData.get("valor-compra")) as number,
      valor_venda: Number(formData.get("valor-venda")) as number,
      estoque: 0,
    };

    post(obj);
  };

  return (
    <div className="modal new-product-modal bg-white">
      <header className="bg-blue-900 text-white p-3 flex items-center justify-between mb-4">
        <h1 className="md:text-2xl font-bold flex items-center justify-between gap-2 w-full">
          Novo Cliente
          <FontAwesomeIcon
            icon={faXmark}
            onClick={() =>
              document
                .querySelector(".new-product-modal")
                ?.removeAttribute("open")
            }
          />
        </h1>
      </header>
      <div className="p-4 bg-white rounded-md shadow-md h-full">
        <form className="flex flex-col gap-4 max-w-300" onSubmit={handleSubmit}>
          <div className="flex flex-col gap-1">
            <label htmlFor="nome" className="font-medium">
              Nome:
            </label>
            <input
              type="text"
              id="nome"
              name="nome"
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
              name="valor-compra"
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
              name="valor-venda"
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
              name="estoque"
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
      </div>
    </div>
  );
}
