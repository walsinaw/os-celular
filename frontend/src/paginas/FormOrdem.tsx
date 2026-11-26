import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { api, type Cliente, type Ordem, type Tecnico } from '../api'

const vazio = {
  clienteId: '',
  tecnicoId: '',
  marca: '',
  modelo: '',
  imei: '',
  defeito: '',
  diagnostico: '',
  valorOrcamento: '',
  previsaoEntrega: '',
}

export default function FormOrdem() {
  const { id } = useParams()
  const navegar = useNavigate()
  const [form, setForm] = useState(vazio)
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [tecnicos, setTecnicos] = useState<Tecnico[]>([])
  const [erro, setErro] = useState('')
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    api<Cliente[]>('/clientes').then(setClientes)
    api<Tecnico[]>('/tecnicos').then((t) => setTecnicos(t.filter((x) => x.ativo)))
    if (id) {
      api<Ordem>(`/ordens/${id}`).then((o) =>
        setForm({
          clienteId: String(o.clienteId),
          tecnicoId: o.tecnicoId ? String(o.tecnicoId) : '',
          marca: o.marca,
          modelo: o.modelo,
          imei: o.imei ?? '',
          defeito: o.defeito,
          diagnostico: o.diagnostico ?? '',
          valorOrcamento: o.valorOrcamento ?? '',
          previsaoEntrega: o.previsaoEntrega ? o.previsaoEntrega.slice(0, 10) : '',
        }),
      )
    }
  }, [id])

  const campo = (nome: keyof typeof vazio) => ({
    value: form[nome],
    onChange: (e: { target: { value: string } }) => setForm({ ...form, [nome]: e.target.value }),
  })

  async function salvar(e: FormEvent) {
    e.preventDefault()
    setErro('')
    setSalvando(true)
    const corpo = {
      ...form,
      clienteId: Number(form.clienteId),
      tecnicoId: form.tecnicoId ? Number(form.tecnicoId) : null,
      valorOrcamento: form.valorOrcamento ? Number(String(form.valorOrcamento).replace(',', '.')) : null,
      // meio-dia evita a data "voltar um dia" por causa do fuso horário
      previsaoEntrega: form.previsaoEntrega ? `${form.previsaoEntrega}T12:00:00` : null,
    }
    try {
      const ordem = await api<Ordem>(id ? `/ordens/${id}` : '/ordens', {
        method: id ? 'PUT' : 'POST',
        body: JSON.stringify(corpo),
      })
      navegar(`/ordens/${ordem.id}`)
    } catch (err) {
      setErro((err as Error).message)
    } finally {
      setSalvando(false)
    }
  }

  return (
    <form onSubmit={salvar} className="card mx-auto max-w-3xl space-y-4">
      <h2 className="text-2xl font-bold">{id ? `Editar OS #${id}` : 'Nova Ordem de Serviço'}</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span className="font-medium">Cliente *</span>
          <select className="input" required {...campo('clienteId')}>
            <option value="">Selecione...</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>{c.nome} — {c.telefone}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium">Técnico responsável</span>
          <select className="input" {...campo('tecnicoId')}>
            <option value="">Ainda não definido</option>
            {tecnicos.map((t) => (
              <option key={t.id} value={t.id}>{t.nome} ({t.especialidade})</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium">Marca *</span>
          <input className="input" placeholder="Samsung, Apple, Motorola..." required {...campo('marca')} />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium">Modelo *</span>
          <input className="input" placeholder="Galaxy A54" required {...campo('modelo')} />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium">IMEI</span>
          <input className="input" maxLength={20} {...campo('imei')} />
        </label>
        <label className="space-y-1 text-sm">
          <span className="font-medium">Previsão de entrega</span>
          <input type="date" className="input" {...campo('previsaoEntrega')} />
        </label>
      </div>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Defeito relatado pelo cliente *</span>
        <textarea className="input" rows={3} required {...campo('defeito')} />
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Diagnóstico técnico</span>
        <textarea className="input" rows={3} {...campo('diagnostico')} />
      </label>
      <label className="block max-w-xs space-y-1 text-sm">
        <span className="font-medium">Valor do orçamento (R$)</span>
        <input className="input" inputMode="decimal" placeholder="0,00" {...campo('valorOrcamento')} />
      </label>

      {erro && <pre className="whitespace-pre-wrap rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{erro}</pre>}

      <div className="flex gap-2">
        <button className="btn" disabled={salvando}>{salvando ? 'Salvando...' : 'Salvar'}</button>
        <button type="button" className="btn-sec" onClick={() => navegar(-1)}>Cancelar</button>
      </div>
    </form>
  )
}
