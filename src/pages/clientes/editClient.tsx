import { faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { firestore } from "../../../firebase/app_firebase";
import { deleteDoc, doc, updateDoc } from "firebase/firestore";

interface Cliente {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  cpf: string;
  cnpj: string;
}
interface EditClientProps {
  data: Cliente | null;
  set: (cliente: Cliente | null) => void;
}

export default function EditClient({ data, set } : EditClientProps) {
  const { register, setValue } = useForm({
    defaultValues: {
      nome: "",
      email: "",
      telefone: "",
      cpf: "",
      cnpj: "",
    },
  });

  useEffect(() => {
    if (data) {
      setValue("nome", data.nome);
      setValue("email", data.email);
      setValue("telefone", data.telefone);
      setValue("cpf", data.cpf);
      setValue("cnpj", data.cnpj);
    } else {
      setValue("nome", "");
      setValue("email", "");
      setValue("telefone", "");
      setValue("cpf", "");
      setValue("cnpj", "");
    }
  }, [data, setValue]);

  const update = async (clientData: Cliente, id: string) => {
    const clientRef = doc(firestore, "clientes", id);
    await updateDoc(clientRef, {
      nome: clientData.nome,
      email: clientData.email,
      telefone: clientData.telefone,
      cpf: clientData.cpf,
      cnpj: clientData.cnpj,
    }).then(() => {
      alert("Dados atualizados com sucesso!");
      document.querySelector(".edit-client-modal")?.removeAttribute("open");
      set(null);
      window.location.reload();
    });
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);

    const obj: Cliente = {
      id: data?.id || "",
      nome: formData.get("nome") as string,
      email: (formData.get("email") as string) || "",
      telefone: (formData.get("telefone") as string) || "",
      cpf: (formData.get("cpf") as string) || "",
      cnpj: (formData.get("cnpj") as string) || "",
    };
    if (!data) return;
    update(obj, data.id);
  };

  const deleteClient = async (id: string) => {
    const clientRef = doc(firestore, "clientes", id);
    await deleteDoc(clientRef).then(() => {
      alert("Cliente excluído com sucesso!");
      document.querySelector(".edit-client-modal")?.removeAttribute("open");
      set(null);
      window.location.reload();
    });
  }

  return (
    <div className="modal edit-client-modal bg-white">
      <header className="bg-blue-900 text-white p-3 flex items-center justify-between mb-4">
        <h1 className="md:text-2xl font-bold flex items-center justify-between gap-2 w-full">
          Editar Cliente - {data?.nome}
          <FontAwesomeIcon
            icon={faXmark}
            onClick={() => {
              document
                .querySelector(".edit-client-modal")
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
                className="border border-gray-300 rounded-md p-2"
                {...register("nome")}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="email" className="font-medium">
                Email:
              </label>
              <input
                type="email"
                id="email"
                className="border border-gray-300 rounded-md p-2"
                {...register("email")}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="telefone" className="font-medium">
                Telefone:
              </label>
              <input
                type="tel"
                id="telefone"
                className="border border-gray-300 rounded-md p-2"
                {...register("telefone")}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="cpf" className="font-medium">
                Cpf:
              </label>
              <input
                type="text"
                id="cpf"
                className="border border-gray-300 rounded-md p-2"
                {...register("cpf")}
              />
            </div>
            <div className="flex flex-col gap-1">
              <label htmlFor="cnpj" className="font-medium">
                Cnpj:
              </label>
              <input
                type="text"
                id="cnpj"
                className="border border-gray-300 rounded-md p-2"
                {...register("cnpj")}
              />
            </div>

            <nav className="flex gap-2 self-end">
              <button
                type="button"
                className="bg-red-500 text-white font-medium py-2 px-4 rounded-md text-sm shadow-sm w-fit "
                onClick={() => deleteClient(data.id) }
              >
                Excluir
              </button>
              <button
                type="submit"
                className="bg-blue-500 text-white font-medium py-2 px-4 rounded-md text-sm shadow-sm w-fit self-end"
              >
                {" "}
                Salvar
              </button>
            </nav>
          </form>
        )}
      </div>
    </div>
  );
}
