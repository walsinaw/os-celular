import { useEffect, useState, type FormEvent } from 'react'
import { api, type Cliente } from '../api'

const vazio = { nome: '', telefone: '', email: '', cpf: '' }

export default function Clientes() {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [form, setForm] = useState(vazio)
  const [editando, setEditando] = useState<number | null>(null)
  const [busca, setBusca] = useState('')
  const [erro, setErro] = useState('')

  const carregar = () => api<Cliente[]>(`/clientes?busca=${encodeURIComponent(busca)}`).then(setClientes)

  useEffect(() => {
    carregar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busca])

  async function salvar(e: FormEvent) {
    e.preventDefault()
    setErro('')
    try {
      await api(editando ? `/clientes/${editando}` : '/clientes', {
        method: editando ? 'PUT' : 'POST',
        body: JSON.stringify(form),
      })
      setForm(vazio)
      setEditando(null)
      carregar()
    } catch (err) {
      setErro((err as Error).message)
    }
  }

  async function excluir(c: Cliente) {
    if (!confirm(`Excluir ${c.nome}?`)) return
    try {
      await api(`/clientes/${c.id}`, { method: 'DELETE' })
      carregar()
    } catch (err) {
      alert((err as Error).message)
    }
  }

  function editar(c: Cliente) {
    setEditando(c.id)
    setForm({ nome: c.nome, telefone: c.telefone, email: c.email ?? '', cpf: c.cpf ?? '' })
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <form onSubmit={salvar} className="card h-fit space-y-3">
        <h2 className="text-lg font-bold">{editando ? 'Editar cliente' : 'Novo cliente'}</h2>
        <input className="input" placeholder="Nome *" required value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} />
        <input className="input" placeholder="Telefone *" required value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} />
        <input className="input" placeholder="E-mail" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="input" placeholder="CPF" value={form.cpf} onChange={(e) => setForm({ ...form, cpf: e.target.value })} />
        {erro && <pre className="whitespace-pre-wrap rounded-lg bg-rose-50 p-2 text-sm text-rose-700">{erro}</pre>}
        <div className="flex gap-2">
          <button className="btn">Salvar</button>
          {editando && (
            <button type="button" className="btn-sec" onClick={() => { setEditando(null); setForm(vazio) }}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <div className="card space-y-3 lg:col-span-2">
        <input className="input" placeholder="Buscar por nome ou telefone..." value={busca} onChange={(e) => setBusca(e.target.value)} />
        <table className="w-full text-sm">
          <thead className="text-left text-slate-500">
            <tr><th className="py-2">Nome</th><th>Telefone</th><th>E-mail</th><th>OS</th><th></th></tr>
          </thead>
          <tbody>
            {clientes.map((c) => (
              <tr key={c.id} className="border-t border-slate-100">
                <td className="py-2 font-medium">{c.nome}</td>
                <td>{c.telefone}</td>
                <td>{c.email ?? '—'}</td>
                <td>{c._count?.ordens ?? 0}</td>
                <td className="space-x-2 text-right">
                  <button onClick={() => editar(c)} className="text-indigo-700 hover:underline">Editar</button>
                  <button onClick={() => excluir(c)} className="text-rose-600 hover:underline">Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
