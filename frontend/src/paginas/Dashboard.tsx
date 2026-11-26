import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api, data, moeda, STATUS_INFO, type Ordem, type Status } from '../api'
import StatusBadge from '../componentes/StatusBadge'

type Resumo = {
  porStatus: Partial<Record<Status, number>>
  faturamentoMes: number
  entreguesMes: number
  atrasadas: number
  totalClientes: number
  recentes: Ordem[]
}

export default function Dashboard() {
  const [resumo, setResumo] = useState<Resumo | null>(null)
  const [erro, setErro] = useState('')

  useEffect(() => {
    api<Resumo>('/dashboard').then(setResumo).catch((e) => setErro(e.message))
  }, [])

  if (erro) return <p className="text-rose-600">Erro ao carregar: {erro}</p>
  if (!resumo) return <p>Carregando...</p>

  const emAndamento = (['ABERTA', 'EM_ANALISE', 'AGUARDANDO_APROVACAO', 'EM_CONSERTO', 'PRONTA'] as Status[]).reduce(
    (soma, s) => soma + (resumo.porStatus[s] ?? 0),
    0,
  )

  const cards = [
    { titulo: 'OS em andamento', valor: emAndamento },
    { titulo: 'OS atrasadas', valor: resumo.atrasadas, alerta: resumo.atrasadas > 0 },
    { titulo: 'Entregues no mês', valor: resumo.entreguesMes },
    { titulo: 'Faturamento do mês', valor: moeda(resumo.faturamentoMes) },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">Painel da oficina</h2>
        <Link to="/ordens/nova" className="btn">+ Nova OS</Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.titulo} className={`card ${c.alerta ? 'ring-2 ring-rose-300' : ''}`}>
            <p className="text-sm text-slate-500">{c.titulo}</p>
            <p className={`mt-1 text-3xl font-bold ${c.alerta ? 'text-rose-600' : ''}`}>{c.valor}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card">
          <h3 className="mb-3 font-semibold">OS por status</h3>
          <ul className="space-y-2">
            {(Object.keys(STATUS_INFO) as Status[]).map((s) => (
              <li key={s} className="flex items-center justify-between">
                <StatusBadge status={s} />
                <span className="font-semibold">{resumo.porStatus[s] ?? 0}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card lg:col-span-2">
          <h3 className="mb-3 font-semibold">Últimas OS abertas</h3>
          <table className="w-full text-sm">
            <tbody>
              {resumo.recentes.map((o) => (
                <tr key={o.id} className="border-t border-slate-100">
                  <td className="py-2 font-mono text-slate-500">#{o.id}</td>
                  <td>
                    <Link to={`/ordens/${o.id}`} className="font-medium text-indigo-700 hover:underline">
                      {o.marca} {o.modelo}
                    </Link>
                  </td>
                  <td>{o.cliente.nome}</td>
                  <td>{data(o.dataEntrada)}</td>
                  <td><StatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-slate-500">{resumo.totalClientes} clientes cadastrados</p>
        </div>
      </div>
    </div>
  )
}
