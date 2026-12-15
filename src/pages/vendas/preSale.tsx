import { useContext, useRef, useState } from "react";
import { DataContext } from "../../context/CreateContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCartShopping,
  faMagnifyingGlass,
} from "@fortawesome/free-solid-svg-icons";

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

export default function PreSale() {
  const { clientes } = useContext(DataContext)!;
  const [clienteAtual, setClienteAtual] = useState<Cliente | null>(null);
  const [saleDate, setSaleDate] = useState<Date | null>(null);
  const tabela = useRef<HTMLTableSectionElement>(null);

  const search = (event: React.ChangeEvent<HTMLInputElement>) => {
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
  };

  const initSale = () => {
    const novaVenda = {
      id_cliente: clienteAtual?.id,
      cliente: clienteAtual?.nome,
      data: saleDate,
    };

    localStorage.setItem("prosacs:venda_atual", JSON.stringify(novaVenda));

    setTimeout(() => (window.location.href = `/#/nova-venda`), 50);
  };

  return (
    <div className="modal pre-sale bg-[rgba(0,0,0,.3)] flex items-center justify-center">
      <div className="w-full h-full sm:max-w-125 sm:h-auto bg-white rounded-sm overflow-hidden">
        <header className="bg-blue-900 text-white p-3 flex items-center justify-between">
          <h1 className="md:text-lg font-bold">
            Nova Venda
            <FontAwesomeIcon
              icon={faCartShopping}
              className="ml-2 text-white cursor-default!"
            />
          </h1>

          <button
            onClick={() => {
              document.querySelector(".pre-sale")?.removeAttribute("open");
              setClienteAtual(null);
              setSaleDate(null);
            }}
          >
            Cancelar
          </button>
        </header>

        <div className="p-4 min-h-100 flex flex-col">
          <div className="text-blue-950 border-b-2 flex justify-between items-center">
            <input
              type="text"
              placeholder="Nome do cliente..."
              className="px-3 py-1 max-w-40 md:max-w-[auto] font-semibold! placeholder:text-blue-700 placeholder:font-normal"
              onChange={search}
            />
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="ml-2 text-blue-900"
            />
          </div>
          <input
            type="date"
            className="self-end text-blue-950 my-2"
            onChange={(e) => {
              setSaleDate(new Date(e.target.value));
            }}
          />
          <div className="max-h-120 overflow-y-auto">
            <table className="w-full bg-white rounded-md shadow-md">
              <thead className="bg-gray-200">
                <tr>
                  <th className="text-left p-3">id</th>
                  <th className="text-left p-3">Nome</th>
                </tr>
              </thead>

              <tbody ref={tabela}>
                {clientes.map((cliente) => (
                  <tr
                    key={cliente.id}
                    className="border-t"
                    onClick={() => {
                      setClienteAtual(null);
                      setTimeout(() => setClienteAtual(cliente), 50);
                    }}
                  >
                    <td className="p-3 cursor-pointer text-xs">{cliente.id}</td>
                    <td className="p-3 cursor-pointer">
                      {cliente.nome.toUpperCase()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {clienteAtual ? (
            <div className="flex items-center justify-between bg-gray-200 rounded-sm p-2 gap-4 mt-4 animate-(--show-top)">
              <p className="text-sm">
                Cliente selecionado:{" "}
                <span className="underline">
                  {clienteAtual.nome.toUpperCase()}
                </span>
              </p>

              <span className="flex gap-2 self-end text-sm">
                <button
                  className="bg-blue-600 text-white text-sm px-2 py-1 rounded-md w-fit"
                  onClick={initSale}
                >
                  Confirmar
                </button>
              </span>
            </div>
          ) : (
            ""
          )}
        </div>
      </div>
    </div>
  );
}
