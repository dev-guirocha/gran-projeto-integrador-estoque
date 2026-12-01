import { BrowserRouter, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import Produtos from './pages/Produtos.jsx';
import Fornecedores from './pages/Fornecedores.jsx';
import Associacao from './pages/Associacao.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <header className="topo">
        <div className="topo-conteudo">
          <h1 className="marca">Controle de Estoque</h1>
          <nav className="menu" aria-label="Navegação principal">
            <NavLink to="/produtos">Produtos</NavLink>
            <NavLink to="/fornecedores">Fornecedores</NavLink>
            <NavLink to="/associacao">Associação</NavLink>
          </nav>
        </div>
      </header>

      <main className="conteudo">
        <Routes>
          <Route path="/" element={<Navigate to="/produtos" replace />} />
          <Route path="/produtos" element={<Produtos />} />
          <Route path="/fornecedores" element={<Fornecedores />} />
          <Route path="/associacao" element={<Associacao />} />
          <Route path="*" element={<p>Página não encontrada.</p>} />
        </Routes>
      </main>

      <footer className="rodape">Guilherme Rocha · Projeto Integrador — Faculdade Gran</footer>
    </BrowserRouter>
  );
}
