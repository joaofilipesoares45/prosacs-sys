import { useContext, useEffect, useState } from "react";
import { getDate, getTotalValue, numberForBrl } from "../../utils/functions.ts";
import { deleteDoc, doc, getDoc, updateDoc } from "firebase/firestore";
import { firestore } from "../../../firebase/app_firebase.ts";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBoxArchive, faXmark } from "@fortawesome/free-solid-svg-icons";
import { DataContext } from "../../context/CreateContext.tsx";

interface Venda {
  id: string;
  id_cliente: string;
  cliente: string;
  data: string;
  total: number;
  status: boolean;
  produtos: [];
  historico_pagamentos: [];
  desconto: number;
}

export default function ResumeSale() {
  const { clientes } = useContext(DataContext)!;
  const [vendaAtual, setVendaAtual] = useState<Venda | null>(null);
  const [paymentValue, setPaymentValue] = useState<number | string>(0);
  const [discountValue, setDiscountValue] = useState<number | string>(0);

  useEffect(() => {
    const getSale = async () => {
      const id = JSON.parse(localStorage.getItem("prosacs:venda_atual") || "");

      const SaleRef = doc(firestore, "vendas", id);
      const res = await getDoc(SaleRef);
      const data = { ...res.data(), id: id };
      setVendaAtual(data as Venda);
    };
    getSale();
  }, [vendaAtual]);

  const cancel = () => {
    localStorage.removeItem("prosacs:venda_atual");
    window.location.href = "#/vendas";
  };

  const deleteSale = async () => {
    const sale = vendaAtual;
    sale?.produtos.forEach(
      async (item: {
        produto: { id: string; estoque: number };
        quant: number;
      }) => {
        const produto = item.produto;
        produto.estoque += item.quant;
        const productRef = doc(firestore, "produtos", produto.id);
        await updateDoc(productRef, produto);
      },
    );
    const cl = clientes.filter((item) => item.id === sale?.id_cliente)[0];
    console.log(cl.divida_total - getTotalValue(sale?.produtos));

    const clientRef = doc(firestore, "clientes", String(sale?.id_cliente));
    await updateDoc(clientRef, {
      divida_total: cl.divida_total - getTotalValue(sale?.produtos),
    });

    const saleRef = doc(firestore, "vendas", String(sale?.id));
    await deleteDoc(saleRef).then(() => {
      alert("A venda foi excluida do banco de dados!");
      localStorage.removeItem("prosacs:venda_atual");
      window.location.href = "#/vendas";
    });
  };

  const getPayment = async () => {
    if (paymentValue === 0 || paymentValue === "") {
      return alert("Digite um valor valido!");
    }

    if (Number(paymentValue) > Number(vendaAtual?.total)) {
      return alert("Digite um valor valido!");
    }

    const sale = vendaAtual;
    const clientRef = doc(firestore, "clientes", String(sale?.id_cliente));
    const cl = clientes.filter((item) => item.id === sale?.id_cliente)[0];

    await updateDoc(clientRef, {
      divida_total: cl.divida_total - Number(paymentValue),
    });
    if (!sale) return;
    const saleRef = doc(firestore, "vendas", String(sale?.id));
    await updateDoc(saleRef, {
      total: sale.total - Number(paymentValue),
      status: sale.total - Number(paymentValue) === 0 ? true : false,
      historico_pagamentos: [
        ...sale.historico_pagamentos,
        { valor: Number(paymentValue), data: new Date() },
      ],
    });
    alert("Pagamento confirmado!");
    window.location.reload();
  };

  const setDiscount = async (mode: boolean) => {
    const sale = vendaAtual;
    const saleRef = doc(firestore, "vendas", String(sale?.id));
    if (!sale) return;

    if (mode) {
      if (discountValue === 0 || discountValue === "") {
        return alert("Digite um valor valido!");
      }
      const clientRef = doc(firestore, "clientes", String(sale?.id_cliente));
      const cl = clientes.filter((item) => item.id === sale?.id_cliente)[0];
      await updateDoc(clientRef, {
        divida_total: cl.divida_total - Number(discountValue),
      });

      await updateDoc(saleRef, {
        total: sale.total - Number(discountValue),
        desconto: Number(discountValue),
      });
      alert(
        `Desconto de ${numberForBrl(Number(discountValue))} aplicado com sucesso!`,
      );
      window.location.reload();
    } else {
      const clientRef = doc(firestore, "clientes", String(sale?.id_cliente));
      const cl = clientes.filter((item) => item.id === sale?.id_cliente)[0];
      await updateDoc(clientRef, {
        divida_total: cl.divida_total + Number(vendaAtual?.desconto),
      });

      await updateDoc(saleRef, {
        total: sale.total + Number(vendaAtual?.desconto),
        desconto: 0,
      });
      alert("Desconto removido!");
      window.location.reload();
    }
  };

  return (
    <div className="page resume-sale">
      <div className="modal payment-modal flex items-center justify-center h-full w-full bg-[rgba(0,0,0,.5)]">
        <div className="bg-white rounded-sm w-full h-full sm:max-w-80 sm:h-auto overflow-hidden">
          <header className="bg-blue-900 text-white p-3 flex items-center justify-between ">
            <h1 className="md:text-lg font-bold">Pagamento</h1>

            <button
              onClick={() => {
                document
                  .querySelector(".payment-modal")
                  ?.removeAttribute("open");
                setPaymentValue(0);
              }}
            >
              Voltar
            </button>
          </header>

          <div className="flex flex-col justify-center items-center h-full p-2 ">
            <form
              onSubmit={(e) => {
                e.preventDefault();
              }}
              className="flex flex-col items gap-3 bg-gray-200 rounded-md p-5 sm:bg-white"
            >
              <div className="flex flex-col items-center justify-center gap-1 ">
                {vendaAtual && (
                  <h2 className="font-semibold">
                    Valor da dívida: {numberForBrl(vendaAtual?.total)}
                  </h2>
                )}
                <label className="self-center text-xs">
                  Digite abaixo o valor do pagamento!
                </label>
                <input
                  id="asd"
                  name=""
                  type="number"
                  className="text-center border-b-2 pt-2"
                  value={paymentValue}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    const value = Number(e.target.value);
                    setPaymentValue(value);
                  }}
                />
              </div>

              <button
                className="bg-blue-500 text-white text-sm px-4 py-2 rounded-md self-center w-fit "
                type="submit"
                onClick={getPayment}
              >
                Confirmar
              </button>
            </form>
          </div>
        </div>
      </div>
      <div className="modal discount-modal flex items-center justify-center h-full w-full bg-[rgba(0,0,0,.5)]">
        <div className="bg-white rounded-sm w-full h-full sm:max-w-80 sm:h-auto overflow-hidden">
          <header className="bg-blue-900 text-white p-3 flex items-center justify-between ">
            <h1 className="md:text-lg font-bold">Aplicar Desconto</h1>

            <button
              onClick={() => {
                document
                  .querySelector(".discount-modal")
                  ?.removeAttribute("open");
                setDiscountValue(0);
              }}
            >
              Voltar
            </button>
          </header>
          {vendaAtual !== null && vendaAtual["desconto"] ? (
            <div className="flex flex-col justify-center items-center h-full p-2 ">
              <h2 className="text-gray-600 text-center p-5">
                Desconto aplicado: {numberForBrl(vendaAtual["desconto"])}
              </h2>
              <button
                onClick={() => setDiscount(false)}
                className="bg-red-600 text-white text-sm px-4 py-2 rounded-md self-center w-fit mb-2"
              >
                Remover desconto
              </button>
            </div>
          ) : (
            <div className="flex flex-col justify-center items-center h-full p-2 ">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                }}
                className="flex flex-col items gap-3 bg-gray-200 rounded-md p-5 sm:bg-white"
              >
                <div className="flex flex-col items-center justify-center gap-1 ">
                  {vendaAtual && (
                    <h2 className="font-semibold">
                      Valor da Venda: {numberForBrl(vendaAtual?.total)}
                    </h2>
                  )}
                  <label className="self-center text-xs">
                    Digite abaixo o valor do desconto!
                  </label>
                  <input
                    id="asd"
                    name=""
                    type="number"
                    className="text-center border-b-2 pt-2"
                    value={discountValue}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      const value = Number(e.target.value);
                      setDiscountValue(value);
                    }}
                  />
                </div>

                <button
                  className="bg-blue-500 text-white text-sm px-4 py-2 rounded-md self-center w-fit "
                  type="submit"
                  onClick={() => setDiscount(true)}
                >
                  Confirmar
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
      <div className="modal payment-history flex items-center justify-center h-full w-full bg-[rgba(0,0,0,.5)]">
        <div className="bg-white rounded-sm w-full h-full sm:max-w-100 sm:h-auto overflow-hidden p-3">
          <header className="flex justify-between items-center border-b-2 mb-3">
            <h1 className="text-lg font-bold">Histórico de pagamentos</h1>
            <FontAwesomeIcon
              icon={faXmark}
              className="text-lg"
              onClick={() => {
                document
                  .querySelector(".payment-history")
                  ?.removeAttribute("open");
              }}
            />
          </header>
          <div className="flex flex-col-reverse gap-1 max-h-115 overflow-y-scroll">
            {vendaAtual?.historico_pagamentos ? (
              vendaAtual.historico_pagamentos.map(
                (item: { data: Date; valor: number }, index: number) => {
                  return (
                    <div
                      key={index + "asdasfg"}
                      className="bg-gray-100 rounded-md p-3"
                    >
                      <p className="text-gray-600">
                        {getDate(item.data).data} - {getDate(item.data).hora}
                      </p>
                      <p className="font-semibold">
                        Valor: {numberForBrl(item.valor)}
                      </p>
                    </div>
                  );
                },
              )
            ) : (
              <h2 className="text-gray-500 text-center p-5">
                Nenhum pagamento registrado.
              </h2>
            )}
          </div>
        </div>
      </div>

      <header className="bg-blue-900 text-white p-3 flex items-center justify-between">
        <h1 className="md:text-2xl font-bold">ID: {vendaAtual?.id}</h1>
        <button className="bg-blue-900 text-white rounded-md" onClick={cancel}>
          Voltar
        </button>
      </header>
      {vendaAtual !== null ? (
        <div className="p-2 flex flex-col justify-between sm:h-auto h-[calc(100%-60px)]">
          <div className="">
            <h2 className="text-xl font-semibold">
              {getDate(vendaAtual.data).data} - {getDate(vendaAtual.data).hora}
            </h2>
            <h2>Cliente: {vendaAtual.cliente.toUpperCase()}</h2>

            <div className="flex flex-col gap-2 w-full bg-gray-400 rounded-sm overflow-hidden mt-2">
              <header className="bg-gray-700 text-white p-3 flex items-center justify-between ">
                <h1 className="md:text-lg font-bold">Produtos </h1>
                <FontAwesomeIcon
                  icon={faBoxArchive}
                  className="text-lg cursor-default!"
                />
              </header>

              <div className="p-2 max-h-115 overflow-y-scroll">
                <div className="flex flex-col gap-2">
                  {vendaAtual.produtos.map(
                    (
                      item: {
                        produto: { nome: string; valor_venda: number };
                        quant: number;
                      },
                      index: number,
                    ) => {
                      return (
                        <div
                          className="flex justify-between items-center p-2 rounded-sm bg-white relative hover:[&>nav]:transform-none overflow-hidden"
                          key={item.produto.nome + "" + index}
                        >
                          <h3>{item.produto.nome.toUpperCase()}</h3>
                          <p className="text-end text-sm">
                            {item.quant}un <br />
                            {numberForBrl(
                              item.produto.valor_venda * item.quant,
                            )}
                          </p>
                        </div>
                      );
                    },
                  )}
                </div>
              </div>
            </div>
          </div>

          <div>
            <div className="mt-2"></div>

            <div className="my-2">
              <h2 className="text-end font-semibold">
                Total: {numberForBrl(getTotalValue(vendaAtual.produtos))}
              </h2>
              <h2 className="text-end font-semibold">
                Desconto: {numberForBrl(vendaAtual.desconto || 0)}
              </h2>
              <h2 className="text-end font-semibold">
                Dívida restante: {numberForBrl(vendaAtual.total)}
              </h2>
            </div>
            <nav className="flex items-center justify-between sm:justify-end gap-2">
              <button
                className="bg-blue-600 text-white text-sm md:text-md px-4 py-2 rounded-md w-fit self-end"
                onClick={() => {
                  const modal = document.querySelector(".discount-modal");
                  modal?.setAttribute("open", "");
                }}
              >
                Desconto
              </button>
              <div className="flex gap-2 justify-end">
                {vendaAtual.historico_pagamentos.length === 0 ? (
                  <button
                    className="bg-red-600 text-white text-sm md:text-md px-4 py-2 rounded-md w-fit self-end"
                    onClick={deleteSale}
                  >
                    Excluir
                  </button>
                ) : (
                  <button
                    className="bg-blue-600 text-white text-sm md:text-md px-4 py-2 rounded-md w-fit self-end"
                    onClick={() => {
                      const modal = document.querySelector(".payment-history");
                      modal?.setAttribute("open", "");
                    }}
                  >
                    Recebimentos
                  </button>
                )}
                {vendaAtual.total > 0 && (
                  <button
                    className="bg-green-600 text-white text-sm md:text-md px-4 py-2 rounded-md w-fit self-end"
                    onClick={() => {
                      const modal = document.querySelector(".payment-modal");
                      modal?.setAttribute("open", "");
                    }}
                  >
                    Receber pagamento
                  </button>
                )}
              </div>
            </nav>
          </div>
        </div>
      ) : (
        ""
      )}
    </div>
  );
}
