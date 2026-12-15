import { faMagnifyingGlass, faPen } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useContext, useRef, useState } from "react";
import { DataContext } from "../../context/CreateContext";
import NewClient from "./newClient";
import EditClient from "./editClient";

interface Cliente {
  id: string;
  nome: string;
  email: string;
  telefone: string;
  apelido: string;
  cpf: string;
  cnpj: string;
  endereco: string;
  divida_total: number;
}

export default function ClientsPage() {
  const { clientes } = useContext(DataContext)!;
  const tabela = useRef<HTMLTableSectionElement>(null);
  const listdiv = useRef<HTMLDivElement>(null);

  const [clienteAtual, setClienteAtual] = useState<Cliente | null>(null);

  const searchCliente = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value.toLowerCase();
    const rows = tabela.current?.getElementsByTagName("tr") || [];
    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const cells = row.getElementsByTagName("td");
      let found = false;
      for (let j = 0; j < cells.length; j++) {
        if (cells[j].textContent?.toLowerCase().includes(query)) {
          found = true;
          break;
        }
      }
      row.style.display = found ? "" : "none";
    }

    if (listdiv.current) {
      const cards = listdiv.current.getElementsByTagName("div");
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const name = card.querySelector("h2")?.textContent?.toLowerCase() || "";
        card.style.display = name.includes(query) ? "" : "none";
      }
    }
  };

  return (
    <div className="page clients-page">
      <NewClient />
      <EditClient
        data={clienteAtual}
        set={(cliente) => setClienteAtual(cliente as Cliente | null)}
      />
      <header className="bg-blue-900 text-white p-3 flex items-center justify-between mb-1 sticky top-0 z-2">
        <h1 className="md:text-2xl font-bold">Gerenciar Clientes</h1>

        <div className="text-white border-b-2">
          <input
            type="text"
            placeholder="Buscar cliente..."
            className="px-3 py-1 max-w-40 md:max-w-[auto]"
            onChange={searchCliente}
          />
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="ml-2 text-white"
          />
        </div>
      </header>

      <div className="p-4">
        <button
          className="bg-blue-900 text-white text-sm px-4 py-2 rounded-md mb-4"
          onClick={() => {
            const modal = document.querySelector(".new-client-modal");
            modal?.setAttribute("open", "");
          }}
        >
          Adicionar Cliente
        </button>
        <table className="w-full bg-white rounded-md shadow-md md:table hidden overflow-hidden">
          <thead className="bg-gray-200">
            <tr>
              <th className="text-left p-3">ID</th>
              <th className="text-left p-3">Nome</th>
              <th className="text-left p-3">Telefone</th>
              <th className="text-left p-3">Ações</th>
            </tr>
          </thead>

          <tbody ref={tabela}>
            {clientes.map((cliente) => (
              <tr
                key={cliente.id}
                className="border-t hover:bg-blue-200 cursor-pointer"
              >
                <td className="p-3">{cliente.id}</td>
                <td className="p-3">{cliente.nome}</td>

                <td
                  className="p-3 wts"
                  onClick={() => {
                    window.open(
                      `https://api.whatsapp.com/send/?phone=${cliente.telefone}&text=Olá, ${cliente.nome}!`,
                    );
                  }}
                >
                  {cliente.telefone}
                </td>
                <td
                  className="p-3"
                  onClick={() => {
                    const modal = document.querySelector(".edit-client-modal");
                    modal?.setAttribute("open", "");
                    setClienteAtual(cliente);
                  }}
                >
                  {<FontAwesomeIcon icon={faPen} className="ml-2 text-black" />}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="md:hidden cursor-pointer" ref={listdiv}>
          {clientes.map((cliente) => (
            <div
              key={cliente.id}
              className={` p-4 rounded-md shadow-md mb-4 ${cliente.divida_total > 0 ? "border-b-2 border-red-600" : "border-b-2 border-green-600"}`}
              onClick={() => {
                const modal = document.querySelector(".edit-client-modal");
                modal?.setAttribute("open", "");
                setClienteAtual(cliente);
              }}
            >
              <h2 className="text-lg font-semibold">{cliente.nome}</h2>
              <p className="text-gray-600">{cliente.email}</p>
              <p
                className="text-gray-600"
                onClick={() => {
                  window.open(
                    `https://api.whatsapp.com/send/?phone=${cliente.telefone}&text=Olá, ${cliente.nome}!`,
                  );
                }}
              >
                {cliente.telefone}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
