import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { addDoc, collection } from "firebase/firestore";
import { firestore } from "../../../firebase/app_firebase";

interface Cliente {
  nome: string;
  email: string;
  telefone: string;
  apelido: string;
  cpf: string;
  cnpj: string;
  endereco: string;
  divida_total: number;
}

export default function NewClient() {

  const post = async (clientData: Cliente) => {
    console.log(clientData);
    const clientsCollectionRef = collection( firestore,"clientes")
    await addDoc(clientsCollectionRef, clientData).then(() => {
      alert("Cliente adicionado no banco de dados!")
      window.location.reload()
    }) 
  }
  
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    if (formData.get("nome") === null) {
      return alert("Preencha o nome do cliente!")
    }
    
    const obj: Cliente = {
      nome: formData.get("nome") as string,
      email: formData.get("email") as string || "",
      telefone: formData.get("telefone") as string || "",
      apelido: "",
      cpf: formData.get("cpf") as string || "",
      cnpj: formData.get("cnpj") as string || "",
      endereco: "Rua passa nada, bairro do embaço, 157, Teresina - PI",
      divida_total: 0,
    };

    post(obj)
  };

  return (
    <div className="modal new-client-modal bg-white">
      <header className="bg-blue-900 text-white p-3 flex items-center justify-between mb-4">
        <h1 className="md:text-2xl font-bold flex items-center justify-between gap-2 w-full">
          Novo Cliente
          <FontAwesomeIcon
            icon={faXmark}
            onClick={() =>
              document
                .querySelector(".new-client-modal")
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
            <label htmlFor="email" className="font-medium">
              Email:
            </label>
            <input
              type="email"
              id="email"
              name="email"
              className="border border-gray-300 rounded-md p-2"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="telefone" className="font-medium">
              Telefone:
            </label>
            <input
              type="tel"
              id="telefone"
              name="telefone"
              className="border border-gray-300 rounded-md p-2"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cpf" className="font-medium">
              Cpf:
            </label>
            <input
              type="text"
              id="cpf"
              name="cpf"
              className="border border-gray-300 rounded-md p-2"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="cnpj" className="font-medium">
              Cnpj:
            </label>
            <input
              type="text"
              id="cnpj"
              name="cnpj"
              className="border border-gray-300 rounded-md p-2"
            />
          </div>

          {/* <button
            type="button"
            className="bg-blue-500 text-white font-medium py-2 px-4 rounded-md text-sm shadow-sm w-fit"
          >
            Novo endereço
          </button>
          <div className="flex flex-col gap-1">
            <label htmlFor="endereço" className="font-medium">
              Endereço:
            </label>
            <input
              type="text"
              id="endereco"
              className="border border-gray-300 rounded-md p-2"
            />
          </div> */}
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
