import { HashRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/home";
import NotFoundPage from "./components/NotFoundPage.js";
import ClientsPage from "./pages/clientes/index.js";
import ProductsPage from "./pages/produtos/index.js";
import SalesPage from "./pages/vendas/index.js";
import ReportsPage from "./pages/relatorios/index.js";
import NewSale from "./pages/vendas/newSale.js";
import ResumeSale from "./pages/vendas/resumeSale.js";

export default function RouterApp() {
  return (
    <HashRouter basename="/">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<NotFoundPage />} />
        <Route path="/clientes" element={<ClientsPage />} />
        <Route path="/produtos" element={<ProductsPage />} />
        <Route path="/vendas" element={<SalesPage />} />
        <Route path="/nova-venda" element={<NewSale />} />
        <Route path="/editar-venda" element={<ResumeSale />} />
        <Route path="/relatorios" element={<ReportsPage />} />
      </Routes>
    </HashRouter>
  );
}
