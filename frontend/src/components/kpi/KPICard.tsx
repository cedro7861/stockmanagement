import type { LucideIcon } from 'lucide-react'
import clsx from 'clsx'

interface Props {
  title: string
  value: string | number
  icon: LucideIcon
  iconClassName?: string
}

export default function KPICard({ title, value, icon: Icon, iconClassName }: Props) {
  return (
    <div className="rounded-lg border border-pink-100 bg-white p-4 shadow-sm flex items-center gap-3 ">
      <div className={clsx('h-12 w-12 rounded-lg grid place-items-center', iconClassName || 'bg-pink-500 text-white')}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <div className="text-sm text-gray-500 ">{title}</div>
        <div className="text-2xl font-bold text-gray-800 ">{value}</div>
      </div>
    </div>
  )
}

