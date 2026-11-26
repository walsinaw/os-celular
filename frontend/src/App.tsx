import { NavLink, Route, Routes } from 'react-router-dom'
import Dashboard from './paginas/Dashboard'
import Ordens from './paginas/Ordens'
import FormOrdem from './paginas/FormOrdem'
import DetalheOrdem from './paginas/DetalheOrdem'
import Clientes from './paginas/Clientes'
import Tecnicos from './paginas/Tecnicos'

const links = [
  { para: '/', texto: 'Painel' },
  { para: '/ordens', texto: 'Ordens de Serviço' },
  { para: '/clientes', texto: 'Clientes' },
  { para: '/tecnicos', texto: 'Técnicos' },
]

export default function App() {
  return (
    <div className="min-h-screen">
      <header className="bg-indigo-700 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-4 py-3">
          <h1 className="text-lg font-bold">📱 OS Celular</h1>
          <nav className="flex flex-wrap gap-1">
            {links.map((l) => (
              <NavLink
                key={l.para}
                to={l.para}
                end={l.para === '/'}
                className={({ isActive }) =>
                  `rounded-md px-3 py-1.5 text-sm ${isActive ? 'bg-white/20 font-semibold' : 'hover:bg-white/10'}`
                }
              >
                {l.texto}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/ordens" element={<Ordens />} />
          <Route path="/ordens/nova" element={<FormOrdem />} />
          <Route path="/ordens/:id" element={<DetalheOrdem />} />
          <Route path="/ordens/:id/editar" element={<FormOrdem />} />
          <Route path="/clientes" element={<Clientes />} />
          <Route path="/tecnicos" element={<Tecnicos />} />
        </Routes>
      </main>
    </div>
  )
}
