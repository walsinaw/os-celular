import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, data, moeda, STATUS_INFO, type Ordem, type Status } from '../api'
import StatusBadge from '../componentes/StatusBadge'

export default function Ordens() {
  const [ordens, setOrdens] = useState<Ordem[]>([])
  const [status, setStatus] = useState<Status | ''>('')
  const [busca, setBusca] = useState('')
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    // pequeno atraso pra não chamar a API a cada tecla digitada
    const t = setTimeout(() => {
      const params = new URLSearchParams()
      if (status) params.set('status', status)
      if (busca) params.set('busca', busca)
      setCarregando(true)
      api<Ordem[]>(`/ordens?${params}`)
        .then(setOrdens)
        .finally(() => setCarregando(false))
    }, 300)
    return () => clearTimeout(t)
  }, [status, busca])

  const atrasada = (o: Ordem) =>
    o.previsaoEntrega && new Date(o.previsaoEntrega) < new Date() && !['PRONTA', 'ENTREGUE', 'CANCELADA'].includes(o.status)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Ordens de Serviço</h2>
        <Link to="/ordens/nova" className="btn">+ Nova OS</Link>
      </div>

      <div className="card flex flex-wrap gap-3">
        <input
          className="input max-w-sm"
          placeholder="Buscar por nº, cliente, marca ou modelo..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />
        <select className="input max-w-xs" value={status} onChange={(e) => setStatus(e.target.value as Status | '')}>
          <option value="">Todos os status</option>
          {(Object.keys(STATUS_INFO) as Status[]).map((s) => (
            <option key={s} value={s}>{STATUS_INFO[s].label}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-x-auto p-0">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-500">
            <tr>
              <th className="px-4 py-3">Nº</th>
              <th>Aparelho</th>
              <th>Cliente</th>
              <th>Técnico</th>
              <th>Entrada</th>
              <th>Previsão</th>
              <th>Orçamento</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {ordens.map((o) => (
              <tr key={o.id} className="border-t border-slate-100 hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-slate-500">#{o.id}</td>
                <td>
                  <Link to={`/ordens/${o.id}`} className="font-medium text-indigo-700 hover:underline">
                    {o.marca} {o.modelo}
                  </Link>
                </td>
                <td>{o.cliente.nome}</td>
                <td>{o.tecnico?.nome ?? <span className="text-slate-400">—</span>}</td>
                <td>{data(o.dataEntrada)}</td>
                <td className={atrasada(o) ? 'font-semibold text-rose-600' : ''}>
                  {data(o.previsaoEntrega)} {atrasada(o) && '⚠'}
                </td>
                <td>{moeda(o.valorOrcamento)}</td>
                <td><StatusBadge status={o.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!carregando && ordens.length === 0 && <p className="p-6 text-center text-slate-500">Nenhuma OS encontrada.</p>}
      </div>
    </div>
  )
}
