import { useContext } from "react";
import { DataContext } from "../../context/CreateContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBoxArchive, faChartColumn, faTag, faUser, faUsers } from "@fortawesome/free-solid-svg-icons";

const baseUrl = "/#";

const vendasArrecadacao = [
  {
    periodo: "Resumo do Dia",
    valores: [1000.0, 800.0],
  },
  {
    periodo: "Resumo Semanal",
    valores: [5000.0, 4000.0],
  },
  {
    periodo: "Resumo Mensal",
    valores: [20000.0, 16000.0],
  },
];

export default function Home() {
  const { usuarioAtual } = useContext(DataContext)!;

  return (
    <div className="page home-page bg-blue-50 h-[110vw]">
      <header className="bg-blue-900 text-white p-3 flex items-center justify-between sticky top-0 z-2 shadow-md">
        <a href="" className="text-lg font-semibold">
          Prosacs_Sys
        </a>

        <div className="flex items-center gap-2">
          <span className="text-sm">{usuarioAtual?.vendedor}</span>
          <FontAwesomeIcon
            icon={faUser}
            className="rounded-full bg-blue-700 p-[10px_8px]"
          />
        </div>
      </header>

      <div className="flex gap-4 p-4 overflow-x-scroll">
        {vendasArrecadacao.map((item) => (
          <div
            key={item.periodo}
            className="bg-white p-4 rounded-md shadow-md flex flex-col gap-2 "
          >
            <span className="flex items-center gap-2 text-[0.7rem] text-nowrap">
              {item.periodo}
            </span>

            <span className="flex flex-col text-[0.7rem] text-nowrap">
              <p className="text-lg font-bold text-blue-950 text-nowrap">
               Vendas: R$ {item.valores[0].toFixed(2)}
              </p>
              <p className="text-lg font-bold text-blue-950 text-nowrap">
               Arrecadação: R$ {item.valores[1].toFixed(2)}
              </p>
            </span>
          </div>
        ))}
      </div>

      <div className="p-4 bg-white rounded-md mb-4">
        <h2 className="text-lg font-semibold bg-blue-100 p-2 rounded-sm">Ações</h2>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            className="bg-red-500 text-white font-medium p-4 rounded-md text-sm shadow-sm gap-3! sm:opacity-95 hover:opacity-100 hover:scale-[1.005]"
            onClick={() => (window.location.href = `${baseUrl}clientes`)}
          >
            <span>Clientes</span> <FontAwesomeIcon icon={faUsers} />
          </button>

          <button
            className="bg-green-500 text-white font-medium p-4 rounded-md text-sm shadow-sm gap-3! sm:opacity-95 hover:opacity-100 hover:scale-[1.005]"
            onClick={() => (window.location.href = `${baseUrl}produtos`)}
          >
            <span>Produtos</span> <FontAwesomeIcon icon={faBoxArchive} />
          </button>

          <button
            className="bg-blue-500 text-white font-medium p-4 rounded-md text-sm shadow-sm gap-3! sm:opacity-95 hover:opacity-100 hover:scale-[1.005]"
            onClick={() => (window.location.href = `${baseUrl}vendas`)}
          >
            <span>Vendas</span> <FontAwesomeIcon icon={faTag} />
          </button>
          <button
            className="bg-orange-500 text-white font-medium p-4 rounded-md text-sm shadow-sm gap-3! sm:opacity-95 hover:opacity-100 hover:scale-[1.005]"
            onClick={() => (window.location.href = `${baseUrl}relatorios`)}
          >
            <span>Relatórios</span> <FontAwesomeIcon icon={faChartColumn} />
          </button>
        </div>
      </div>

      <div className="p-4 min-h-100 bg-white rounded-md">
        Gráficos e outras informações podem ser adicionados aqui!
      </div>
    </div>
  );
}
