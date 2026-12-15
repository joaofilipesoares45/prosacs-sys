import { createContext } from "react";

interface Usuario {
  vendedor: string;
  id: string;
}

interface Produto {
  nome: string;
  id: string;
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
  total: number;
  status: boolean;
  produtos: []
}

interface DataContextType {
  usuarios: Usuario[];
  usuarioAtual: Usuario | null;
  produtos: Produto[];
  clientes: Cliente[];
  vendas: Venda[];
}

export const DataContext = createContext<DataContextType | undefined>(undefined);
