const API = import.meta.env.VITE_API_URL ?? 'http://localhost:3000'

export type Status =
  | 'ABERTA'
  | 'EM_ANALISE'
  | 'AGUARDANDO_APROVACAO'
  | 'EM_CONSERTO'
  | 'PRONTA'
  | 'ENTREGUE'
  | 'CANCELADA'

export const STATUS_INFO: Record<Status, { label: string; cor: string }> = {
  ABERTA: { label: 'Aberta', cor: 'bg-sky-100 text-sky-800' },
  EM_ANALISE: { label: 'Em análise', cor: 'bg-violet-100 text-violet-800' },
  AGUARDANDO_APROVACAO: { label: 'Aguardando aprovação', cor: 'bg-amber-100 text-amber-800' },
  EM_CONSERTO: { label: 'Em conserto', cor: 'bg-orange-100 text-orange-800' },
  PRONTA: { label: 'Pronta p/ retirada', cor: 'bg-emerald-100 text-emerald-800' },
  ENTREGUE: { label: 'Entregue', cor: 'bg-slate-200 text-slate-700' },
  CANCELADA: { label: 'Cancelada', cor: 'bg-rose-100 text-rose-800' },
}

export type Cliente = {
  id: number
  nome: string
  telefone: string
  email: string | null
  cpf: string | null
  _count?: { ordens: number }
}

export type Tecnico = {
  id: number
  nome: string
  especialidade: string
  ativo: boolean
  _count?: { ordens: number }
}

export type Historico = { id: number; status: Status; observacao: string | null; criadoEm: string }

export type Ordem = {
  id: number
  clienteId: number
  tecnicoId: number | null
  marca: string
  modelo: string
  imei: string | null
  defeito: string
  diagnostico: string | null
  valorOrcamento: string | null // o Prisma devolve Decimal como string no JSON
  status: Status
  dataEntrada: string
  previsaoEntrega: string | null
  dataEntrega: string | null
  cliente: { id: number; nome: string; telefone: string }
  tecnico: { id: number; nome: string } | null
  historico?: Historico[]
  proximosStatus?: Status[]
}

export async function api<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
  const resp = await fetch(API + caminho, {
    ...opcoes,
    headers: { 'Content-Type': 'application/json', ...opcoes.headers },
  })
  if (resp.status === 204) return undefined as T
  const dados = await resp.json()
  if (!resp.ok) {
    const msg = dados.detalhes ? dados.detalhes.join('\n') : dados.erro
    throw new Error(msg ?? 'Erro na requisição')
  }
  return dados
}

export const moeda = (v: string | number | null) =>
  v == null ? '—' : Number(v).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export const data = (v: string | null) => (v ? new Date(v).toLocaleDateString('pt-BR') : '—')
