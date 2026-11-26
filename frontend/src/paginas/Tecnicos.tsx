import { useEffect, useState, type FormEvent } from 'react'
import { api, type Tecnico } from '../api'

export default function Tecnicos() {
  const [tecnicos, setTecnicos] = useState<Tecnico[]>([])
  const [form, setForm] = useState({ nome: '', especialidade: '' })
  const [erro, setErro] = useState('')

  const carregar = () => api<Tecnico[]>('/tecnicos').then(setTecnicos)
  useEffect(() => { carregar() }, [])

  async function salvar(e: FormEvent) {
    e.preventDefault()
    setErro('')
    try {
      await api('/tecnicos', { method: 'POST', body: JSON.stringify(form) })
      setForm({ nome: '', especialidade: '' })
      carregar()
    } catch (err) {
      setErro((err as Error).message)
    }
  }

  async function alternarAtivo(t: Tecnico) {
    await api(`/tecnicos/${t.id}`, { method: 'PUT', body: JSON.stringify({ ativo: !t.ativo }) })
    carregar()
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <form onSubmit={salvar} className="card h-fit space-y-3">
        <h2 className="text-lg font-bold">Novo técnico</h2>
        <input className="input" placeholder="Nome *" required value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
        <input className="input" placeholder="Especialidade *" required value={form.especialidade} onChange={(e) => setForm({ ...form, especialidade: e.target.value })} />
        {erro && <pre className="whitespace-pre-wrap rounded-lg bg-rose-50 p-2 text-sm text-rose-700">{erro}</pre>}
        <button className="btn">Salvar</button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2 lg:col-span-2">
        {tecnicos.map((t) => (
          <div key={t.id} className={`card ${t.ativo ? '' : 'opacity-60'}`}>
            <p className="font-semibold">{t.nome}</p>
            <p className="text-sm text-slate-500">{t.especialidade}</p>
            <p className="mt-2 text-sm">{t._count?.ordens ?? 0} OS em andamento</p>
            <button onClick={() => alternarAtivo(t)} className="mt-3 text-sm text-indigo-700 hover:underline">
              {t.ativo ? 'Desativar' : 'Reativar'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
