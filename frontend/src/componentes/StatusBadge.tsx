import { STATUS_INFO, type Status } from '../api'

export default function StatusBadge({ status }: { status: Status }) {
  const info = STATUS_INFO[status]
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${info.cor}`}>{info.label}</span>
}
