import {
  faBoxArchive,
  faMagnifyingGlass,
  faMinus,
  faPlus,
  faShoppingCart,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useContext, useRef, useState, type ChangeEvent } from "react";
import { DataContext } from "../../context/CreateContext";
import { getTotalValue, numberForBrl } from "../../utils/functions.ts";
import { addDoc, collection, doc, updateDoc } from "firebase/firestore";
import { firestore } from "../../../firebase/app_firebase.ts";

interface Venda {
  id: string;
  id_cliente: string;
  cliente: string;
  data: string;
  total: number;
  status: boolean;
  produtos: [];
  historico_pagamentos: [];
}

interface Produto {
  id: string;
  nome: string;
  valor_compra: number;
  valor_venda: number;
  estoque: number;
  vendido: number;
}

interface ItemVenda {
  produto: Produto;
  quant: number;
}

export default function NewSale() {
  const [vendaAtual, setVendaAtual] = useState<Venda | null>(null);
  const { produtos, clientes } = useContext(DataContext)!;
  const [selectedProduct, setSelectedProduct] = useState<Produto | null>();
  const [listProducts, setListProducts] = useState<ItemVenda[]>([]);

  const [quant, setQuant] = useState<number>(0);

  const tabela = useRef<HTMLTableSectionElement>(null);
  const listdiv = useRef<HTMLDivElement>(null);

  if (vendaAtual === null) {
    setVendaAtual(
      JSON.parse(localStorage.getItem("prosacs:venda_atual") || "null"),
    );
  }

  const cancel = () => {
    localStorage.removeItem("prosacs:venda_atual");
    window.location.href = "#/vendas";
  };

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

  const finish = async () => {
    let date = new Date();
    if (vendaAtual?.data !== undefined && vendaAtual?.data !== null) {
      date = new Date(vendaAtual.data);
    }

    const sale = {
      id_cliente: vendaAtual?.id_cliente,
      cliente: vendaAtual?.cliente,
      data: date,
      total: getTotalValue(listProducts),
      status: false,
      produtos: listProducts,
      historico_pagamentos: [],
    };

    console.log(sale);

    sale.produtos.forEach(async (item: { produto: Produto; quant: number }) => {
      const produto = item.produto;
      produto.estoque -= item.quant;
      const productRef = doc(firestore, "produtos", produto.id);
      await updateDoc(productRef,{... produto});
    });
    const cl = clientes.filter((item) => item.id === sale?.id_cliente)[0];
    
    const clientRef = doc(firestore, "clientes", String(sale.id_cliente));
    await updateDoc(clientRef, {
      divida_total: cl.divida_total + getTotalValue(listProducts),
    });

    const salesCollectionsRef = collection(firestore, "vendas");
    await addDoc(salesCollectionsRef, sale).then(() => {
      alert("Venda finalizada!");
      localStorage.removeItem("prosacs:venda_atual");
      window.location.href = "#/vendas";
      window.location.reload();
    });
  };

  return (
    <div className="page new-sale">
      <header className="bg-blue-900 text-white p-3 flex items-center justify-between ">
        <h1 className="md:text-2xl font-bold">Nova Venda</h1>
        {listProducts.length === 0 && (
          <button
            className="bg-red-500 text-white text-sm px-4 py-2 rounded-md w-fit"
            onClick={cancel}
          >
            Cancelar
          </button>
        )}
      </header>

      <div className="p-2 grid md:grid-cols-2 gap-2">
        <div className="bg-gray-200 p-2 rounded-md sm:text-lg flex flex-col">
          <p className="flex justify-between items-center gap-2.5 font-semibold">
            Cliente: {vendaAtual?.cliente}{" "}
            <div className="flex items-center gap-1">
              {listProducts.length > 0 && (
                <span className="mb-[.5px]">{listProducts.length}</span>
              )}
              <FontAwesomeIcon
                icon={faShoppingCart}
                className="hidden! sm:flex! text-lx!"
              />
              <FontAwesomeIcon
                icon={faShoppingCart}
                className="flex! sm:hidden! text-lx!"
                onClick={() => {
                  if (listProducts.length > 0) {
                    const modal = document.querySelector(".resume-sale");
                    modal?.setAttribute("open", "");
                  }
                }}
              />
            </div>
          </p>
          {listProducts.length > 0 ? (
            <h2 className="mt-2.5 hidden sm:block">Produtos adicionados:</h2>
          ) : (
            <h2 className="mt-2.5 hidden sm:block">
              Nenhum produto adicionado.
            </h2>
          )}
          <div className="hidden sm:block mt-4 max-h-120 overflow-y-scroll">
            {listProducts ? (
              <div className="flex flex-col gap-2">
                {listProducts.map((item: { produto: Produto; quant: number }, index) => {
                  return (
                    <div
                      className="flex justify-between items-center p-2 px-5 rounded-sm bg-white cursor-pointer relative hover:[&>nav]:transform-none overflow-hidden"
                      key={item.produto.nome + "" + "" + index}
                    >
                      <h3>{item.produto.nome.toUpperCase()}</h3>
                      <p className="text-end text-sm">
                        {item.quant}un <br />
                        {numberForBrl(item.produto.valor_venda * item.quant)}
                      </p>

                      <nav
                        className="flex justify-center items-center absolute right-0 top-0 z-1 transform-[translateX(200px)] transition-all bg-red-500 text-white h-full w-[15%] hover:bg-red-600"
                        onClick={() => {
                          setListProducts(
                            listProducts.filter((_, i) => i !== index),
                          );
                        }}
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </nav>
                    </div>
                  );
                })}
              </div>
            ) : (
              ""
            )}
          </div>

          {listProducts.length > 0 && (
            <div className="flex items-center justify-between mt-2.5 gap-2.5">
              <span>
                SubTotal = {numberForBrl(getTotalValue(listProducts))}
              </span>

              <button
                className="bg-blue-600 text-white text-sm px-4 py-2 rounded-md w-fit"
                onClick={finish}
              >
                Finalizar Venda
              </button>
            </div>
          )}
        </div>

        <div className="p-2 bg-gray-200 rounded-md">
          <div className="flex items-center justify-between gap-10 mb-3">
            <FontAwesomeIcon icon={faBoxArchive} />
            <div className="flex justify-between items-center text-blue-950 border-b-2 w-full max-w-90">
              <input
                type="text"
                placeholder="Buscar produto..."
                className="px-2"
                onChange={search}
              />
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                className="ml-2 text-blue-950"
              />
            </div>
          </div>

          <div className="max-h-120 overflow-y-auto">
            <table className="w-full bg-white rounded-md md:table hidden">
              <thead className="bg-gray-200">
                <tr>
                  <th className="text-left p-3">Nome</th>
                  <th className="text-left p-3">Preço compra</th>
                  <th className="text-left p-3">Preço venda</th>
                  <th className="text-left p-3">Estoque</th>
                </tr>
              </thead>

              <tbody ref={tabela}>
                {produtos.map((produto) => (
                  <tr
                    key={produto.id}
                    className="border-t cursor-pointer"
                    onClick={() => {
                      const modal = document.querySelector(".add-product");
                      modal?.setAttribute("open", "");
                      modal?.querySelector("input")?.focus();
                      setSelectedProduct(produto);
                    }}
                  >
                    <td className="p-3">{produto.nome.toUpperCase()}</td>
                    <td className="p-3">
                      {numberForBrl(produto.valor_compra)}
                    </td>
                    <td className="p-3">{numberForBrl(produto.valor_venda)}</td>
                    <td className="p-3 text-sm">{produto.estoque} un</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div
            className="md:hidden cursor-pointer max-h-120 overflow-y-auto"
            ref={listdiv}
          >
            {produtos.map((produto) => (
              <div
                key={produto.id}
                className={`p-2 mb-4 ${produto.estoque > 0 ? "border-b-2 border-green-600" : "border-b-2 border-red-600"}`}
                onClick={() => {
                  const modal = document.querySelector(".add-product");
                  modal?.setAttribute("open", "");
                  modal?.querySelector("input")?.focus();
                  setSelectedProduct(produto);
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

      <div className="modal resume-sale bg-[rgba(0,0,0,.3)] flex items-center justify-center">
        {listProducts ? (
          <div className="flex sm:hidden flex-col gap-2 w-full h-full sm:max-w-125 sm:h-auto bg-white rounded-sm overflow-hidden">
            <header className="bg-blue-900 text-white p-3 flex items-center justify-between ">
              <h1 className="md:text-lg font-bold">Resumo da venda</h1>

              <button
                onClick={() => {
                  document
                    .querySelector(".resume-sale")
                    ?.removeAttribute("open");
                }}
              >
                Voltar
              </button>
            </header>

            <div className="p-2">
              {listProducts.map((item: { produto: { nome: string; valor_venda: number }; quant: number }, index: number) => {
                return (
                  <div
                    className="flex justify-between items-center p-2 rounded-sm bg-white cursor-pointer relative hover:[&>nav]:transform-none overflow-hidden"
                    key={item.produto.nome + "" + index}
                  >
                    <h3>{item.produto.nome.toUpperCase()}</h3>
                    <p className="text-end text-sm">
                      {item.quant}un <br />
                      {numberForBrl(item.produto.valor_venda * item.quant)}
                    </p>

                    <nav
                      className="flex justify-center items-center absolute right-0 top-0 z-1 transform-[translateX(200px)] transition-all bg-red-500 text-white h-full w-[20%] hover:bg-red-600"
                      onClick={() => {
                        setListProducts(
                          listProducts.filter((_, i) => i !== index),
                        );
                      }}
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </nav>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          ""
        )}
      </div>

      <div className="modal add-product bg-[rgba(0,0,0,.3)] flex items-center justify-center">
        <div className="w-full max-w-100 bg-white rounded-sm overflow-hidden">
          <header className="bg-blue-900 text-white py-2 px-3 flex items-center justify-between">
            <h1 className="md:text-lg font-bold">
              {selectedProduct?.nome.toUpperCase()}{" "}
            </h1>

            <button
              onClick={() => {
                document.querySelector(".add-product")?.removeAttribute("open");
                setSelectedProduct(null);
              }}
            >
              Cancelar
            </button>
          </header>

          <div className="flex flex-col p-2">
            <p className="self-center">Selecione a quantidade!</p>
            <form
              onSubmit={(e) => {
                e.preventDefault();

                if (!selectedProduct) return;
                if (quant <= 0) {
                  return alert(`Informe um valor maior que "0"`);
                }
                const newItem = { produto: selectedProduct, quant };
                listProducts.push(newItem);
                document.querySelector(".add-product")?.removeAttribute("open");
                setSelectedProduct(null);
                setQuant(0);
              }}
              className="flex flex-col items"
            >
              <div className="flex items-center justify-center my-4">
                <FontAwesomeIcon
                  icon={faMinus}
                  onClick={() => setQuant(quant - 1)}
                />
                <input
                  type="number"
                  className="text-center"
                  value={quant}
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    const value = Number(e.target.value);
                    setQuant(value);
                  }}
                />
                <FontAwesomeIcon
                  icon={faPlus}
                  onClick={() => setQuant(quant + 1)}
                />
              </div>

              <button
                className="bg-blue-500 text-white text-sm px-4 py-2 rounded-md w-fit self-end"
                type="submit"
              >
                Confirmar
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
