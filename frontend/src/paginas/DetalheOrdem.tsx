import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api, data, moeda, STATUS_INFO, type Ordem, type Status } from '../api'
import StatusBadge from '../componentes/StatusBadge'

export default function DetalheOrdem() {
  const { id } = useParams()
  const navegar = useNavigate()
  const [ordem, setOrdem] = useState<Ordem | null>(null)
  const [obs, setObs] = useState('')
  const [erro, setErro] = useState('')

  const carregar = useCallback(() => {
    api<Ordem>(`/ordens/${id}`).then(setOrdem).catch((e) => setErro(e.message))
  }, [id])

  useEffect(carregar, [carregar])

  async function mudarStatus(status: Status) {
    setErro('')
    try {
      await api(`/ordens/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status, observacao: obs || undefined }),
      })
      setObs('')
      carregar()
    } catch (e) {
      setErro((e as Error).message)
    }
  }

  async function excluir() {
    if (!confirm(`Excluir a OS #${id}? Essa ação não pode ser desfeita.`)) return
    await api(`/ordens/${id}`, { method: 'DELETE' })
    navegar('/ordens')
  }

  if (!ordem) return <p>{erro || 'Carregando...'}</p>

  const info = [
    ['Cliente', `${ordem.cliente.nome} — ${ordem.cliente.telefone}`],
    ['Técnico', ordem.tecnico?.nome ?? 'Não definido'],
    ['IMEI', ordem.imei ?? '—'],
    ['Entrada', data(ordem.dataEntrada)],
    ['Previsão', data(ordem.previsaoEntrega)],
    ['Entregue em', data(ordem.dataEntrega)],
    ['Orçamento', moeda(ordem.valorOrcamento)],
  ]

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <div className="card space-y-4 lg:col-span-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-mono text-sm text-slate-500">OS #{ordem.id}</p>
            <h2 className="text-2xl font-bold">{ordem.marca} {ordem.modelo}</h2>
          </div>
          <StatusBadge status={ordem.status} />
        </div>

        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
          {info.map(([rotulo, valor]) => (
            <div key={rotulo}>
              <dt className="text-slate-500">{rotulo}</dt>
              <dd className="font-medium">{valor}</dd>
            </div>
          ))}
        </dl>

        <div>
          <h3 className="text-sm text-slate-500">Defeito relatado</h3>
          <p>{ordem.defeito}</p>
        </div>
        <div>
          <h3 className="text-sm text-slate-500">Diagnóstico</h3>
          <p>{ordem.diagnostico ?? <span className="text-slate-400">Ainda sem diagnóstico</span>}</p>
        </div>

        <div className="flex gap-2 border-t border-slate-100 pt-4">
          <Link to={`/ordens/${ordem.id}/editar`} className="btn-sec">Editar</Link>
          <button onClick={excluir} className="btn-sec text-rose-600">Excluir</button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="card space-y-3">
          <h3 className="font-semibold">Avançar status</h3>
          {ordem.proximosStatus?.length ? (
            <>
              <input className="input" placeholder="Observação (opcional)" value={obs} onChange={(e) => setObs(e.target.value)} />
              <div className="flex flex-wrap gap-2">
                {ordem.proximosStatus.map((s) => (
                  <button
                    key={s}
                    onClick={() => mudarStatus(s)}
                    className={s === 'CANCELADA' ? 'btn-sec text-rose-600' : 'btn'}
                  >
                    {STATUS_INFO[s].label}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">OS finalizada, sem próximos status.</p>
          )}
          {erro && <p className="rounded-lg bg-rose-50 p-2 text-sm text-rose-700">{erro}</p>}
        </div>

        <div className="card">
          <h3 className="mb-3 font-semibold">Histórico</h3>
          <ol className="space-y-3 border-l-2 border-indigo-200 pl-4">
            {ordem.historico?.map((h) => (
              <li key={h.id} className="text-sm">
                <StatusBadge status={h.status} />
                <p className="mt-1 text-xs text-slate-500">{new Date(h.criadoEm).toLocaleString('pt-BR')}</p>
                {h.observacao && <p>{h.observacao}</p>}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}
