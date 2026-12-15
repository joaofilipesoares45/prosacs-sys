import {
  faEllipsisVertical,
  faMagnifyingGlass,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useContext, useRef } from "react";
import PreSale from "./preSale";
import { DataContext } from "../../context/CreateContext";
import { getDate, numberForBrl } from "../../utils/functions.ts";

export default function SalesPage() {
  const { vendas } = useContext(DataContext)!;
  const tabela = useRef<HTMLTableSectionElement>(null);
  const listdiv = useRef<HTMLDivElement>(null);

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

    if (listdiv.current) {
      const cards = listdiv.current.getElementsByTagName("div");
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const name =
          card.querySelector("p>span")?.textContent?.toLowerCase() || "";
        card.style.display = name.includes(query) ? "" : "none";
      }
    }
  };

  const dateSearch = (event: React.ChangeEvent<HTMLInputElement>) => {
    const query = event.target.value.split("-").reverse().join("/");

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
        const name = card.querySelector("h2")?.textContent || "";
        card.style.display = name.includes(query) ? "" : "none";
      }
    }
  };

  const selectSale = (sale: string) => {
    localStorage.setItem("prosacs:venda_atual", JSON.stringify(sale));
    setTimeout(() => (window.location.href = `#/editar-venda`), 50);
  };

  return (
    <div className="page sales-page">
      <PreSale />
      <header className="bg-blue-900 text-white p-3 flex items-center justify-between sticky top-0 z-2">
        <h1 className="md:text-2xl font-bold">Gerenciar Vendas</h1>

        <div className="text-white border-b-2">
          <input
            type="text"
            placeholder="Nome do cliente..."
            className="px-3 py-1 max-w-40 md:max-w-[auto]"
            onChange={search}
          />
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="ml-2 text-white"
          />
        </div>
      </header>

      <div className="p-4">
        <nav className="flex items-center justify-between mb-4">
          <button
            className="bg-blue-900 text-white text-sm px-4 py-2 rounded-md"
            onClick={() => {
              const modal = document.querySelector(".pre-sale");
              modal?.setAttribute("open", "");
            }}
          >
            Nova Venda
          </button>

          <input type="date" onChange={dateSearch} />
        </nav>

        <table className="w-full bg-white rounded-md shadow-md md:table hidden">
          <thead className="bg-gray-200">
            <tr>
              <th className="text-left p-3">ID</th>
              <th className="text-left p-3">Cliente</th>
              <th className="text-left p-3">Data</th>
              <th className="text-left p-3">Hora</th>
              <th className="text-left p-3">Total</th>
              <th className="text-left p-3"></th>
            </tr>
          </thead>

          <tbody ref={tabela}>
            {vendas.map((venda) => (
              <tr key={venda.id} className="border-t">
                <td className="p-3">{venda.id}</td>
                <td className="p-3">{venda.cliente.toUpperCase()}</td>
                <td className="p-3">{getDate(venda.data).data}</td>
                <td className="p-3">{getDate(venda.data).hora}</td>
                <td
                  className={`p-3 ${!venda.status ? "text-red-500" : "text-green-600"} font-semibold`}
                >
                  {numberForBrl(venda.total)}
                </td>
                <td
                  className="p-3 text-center hover:bg-gray-300 cursor-pointer"
                  onClick={() => selectSale(venda.id)}
                >
                  <FontAwesomeIcon icon={faEllipsisVertical} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="md:hidden cursor-pointer" ref={listdiv}>
          {vendas.map((venda) => (
            <div
              key={venda.id}
              className={`p-4 rounded-md shadow-md mb-4 ${venda.status ? "border-b-2 border-green-600" : "border-b-2 border-red-600"}`}
              onClick={() => selectSale(venda.id)}
            >
              <h2 className="text-lg font-semibold">
                {getDate(venda.data).data} - {getDate(venda.data).hora}
              </h2>
              <p className="text-gray-600">
                Cliente: <span>{venda.cliente.toUpperCase()}</span>
              </p>
              <p className="text-gray-600 font-bold">
                Total: {numberForBrl(venda.total)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
