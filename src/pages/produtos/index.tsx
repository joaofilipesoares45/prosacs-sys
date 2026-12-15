import { faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useContext, useRef, useState } from "react";
import { DataContext } from "../../context/CreateContext";
import { numberForBrl } from "../../utils/functions";
import NewProduct from "./newProduct";
import EditProduct from "./editProduct";

interface Produto {
  nome: string;
  id: string;
  valor_compra: number;
  valor_venda: number;
  estoque: number;
  vendido?: number;
}

export default function ProductsPage() {
  const { produtos } = useContext(DataContext)!;
  const [produtoAtual, setProdutoAtual] = useState<Produto | null>(null);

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
        const name = card.querySelector("h2")?.textContent?.toLowerCase() || "";
        card.style.display = name.includes(query) ? "" : "none";
      }
    }
  };
  return (
    <div className="page products-page">
      <NewProduct />
      <EditProduct data={produtoAtual} set={setProdutoAtual} />
      <header className="bg-blue-900 text-white p-3 flex items-center justify-between mb-1 sticky top-0 z-2">
        <h1 className="md:text-2xl font-bold">Gerenciar Produtos</h1>

        <div className="text-white border-b-2">
          <input
            type="text"
            placeholder="Buscar produto..."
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
        <div className="flex items-center justify-between mb-4">
          <button
            className="bg-blue-900 text-white text-sm px-4 py-2 rounded-md"
            onClick={() => {
              const modal = document.querySelector(".new-product-modal");
              modal?.setAttribute("open", "");
            }}
          >
            Adicionar Produto
          </button>
        </div>

        <table className="w-full bg-white rounded-md shadow-md md:table hidden">
          <thead className="bg-gray-200">
            <tr>
              <th className="text-left p-3">ID</th>
              <th className="text-left p-3">Nome</th>
              <th className="text-left p-3">Preço venda</th>
              <th className="text-left p-3">Estoque</th>
            </tr>
          </thead>

          <tbody ref={tabela}>
            {produtos.map((produto) => (
              <tr key={produto.id} className="border-t">
                <td className="p-3">{produto.id}</td>
                <td className="p-3">{produto.nome.toUpperCase()}</td>
                <td className="p-3">{numberForBrl(produto.valor_venda)}</td>
                <td className="p-3">{produto.estoque} un</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="md:hidden cursor-pointer" ref={listdiv}>
          {produtos.map((produto) => (
            <div
              key={produto.id}
              className={` p-4 rounded-md shadow-md mb-4 ${produto.estoque > 0 ? "border-b-2 border-green-600" : "border-b-2 border-red-600"}`}
              onClick={() => {
                const modal = document.querySelector(".edit-product-modal");
                modal?.setAttribute("open", "");
                setProdutoAtual(produto);
              }}
            >
              <h2 className="text-lg font-semibold">
                {produto.nome.toUpperCase()}
              </h2>
              <p className="text-gray-600">
                Preço: {numberForBrl(produto.valor_venda)}
              </p>
              <p className="text-gray-600">Estoque: {produto.estoque} un</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
