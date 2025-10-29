import clsx from 'clsx'

export default function StatusBadge({ status }: { status: 'in' | 'low' | 'out' }) {
  const map = {
    in: 'bg-emerald-100 text-emerald-700',
    low: 'bg-amber-100 text-amber-700',
    out: 'bg-red-100 text-red-700',
  } as const
  return (
    <span className={clsx('px-2 py-1 rounded-full text-xs font-medium', map[status])}>
      {status === 'in' ? 'In-Stock' : status === 'low' ? 'Low Stock' : 'Out-of-Stock'}
    </span>
  )
}
