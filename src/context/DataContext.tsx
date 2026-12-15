import { DataContext } from "./CreateContext";
import { firestore } from "../../firebase/app_firebase";
import { collection, getDocs } from "firebase/firestore";
import { useState, useEffect } from "react";
import { sortByDate } from "../utils/functions.ts";

interface Usuario {
  vendedor: string;
  id: string;
}

interface Produtos {
  id: string;
  nome: string;
  valor_compra: number;
  valor_venda: number;
  estoque: number;
  vendido: number;
}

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

interface Venda {
  id: string;
  id_cliente: string;
  cliente: string;
  data: string;
  status: boolean;
  produtos: []
}
const getData = async (ref: string) => {
  const res = await getDocs(collection(firestore, ref));
  const list = res.docs.map((doc) => ({ ...doc.data(), id: doc.id })) as Array<Record<string, unknown> & { id: string }>;
  if (ref === "clientes" || ref === "produtos") {
    list.sort((a, b) =>
      String("nome" in a ? a.nome : "vendedor" in a ? a.vendedor : "").localeCompare(
        String("nome" in b ? b.nome : "vendedor" in b ? b.vendedor : "")
      )
    );
  }
  return list;
};

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [usuarioAtual, setUsuarioAtual] = useState<Usuario | null>(null);

  const [produtos, setProdutos] = useState<Produtos[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [vendas, setVendas] = useState<Venda[]>([])

  useEffect(() => {
    getData("usuarios").then((data) => setUsuarios(data as Usuario[]));
  }, [setUsuarios]);

  useEffect(() => {
    getData("clientes").then((data) => setClientes(data as Cliente[]));
  }, [setClientes]);

  useEffect(() => {
    getData("produtos").then((data) => setProdutos(data as Produtos[]));
  }, [setProdutos]);

  useEffect(() => {
    getData("vendas").then((data) => {
      setVendas(sortByDate(data) as Venda[]);
    });
  }, [setProdutos]);

  if (usuarioAtual === null) {
    setUsuarioAtual(JSON.parse(localStorage.getItem("prosacs:user") || "null"));
  } 
  
  const value = {
    usuarios,
    setUsuarios,
    usuarioAtual,
    setUsuarioAtual,
    produtos,
    setProdutos,
    clientes,
    setClientes,
    vendas,
    setVendas
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}
