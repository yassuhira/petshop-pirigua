import { Route, Routes } from "react-router-dom"

import { AppShell } from "@/components/layout/AppShell"
import { DashboardPage } from "@/pages/DashboardPage"
import { ProdutosPage } from "@/pages/ProdutosPage"
import { EstoquePage } from "@/pages/EstoquePage"
import { VendasPage } from "@/pages/VendasPage"
import { RelatoriosPage } from "@/pages/RelatoriosPage"

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/produtos" element={<ProdutosPage />} />
        <Route path="/estoque" element={<EstoquePage />} />
        <Route path="/vendas" element={<VendasPage />} />
        <Route path="/relatorios" element={<RelatoriosPage />} />
      </Route>
    </Routes>
  )
}
