import type { ColumnDef } from '@tanstack/react-table'
import { getCoreRowModel, flexRender, useReactTable } from '@tanstack/react-table'
import StatusBadge from '../badges/StatusBadge'

export interface InventoryRow {
  id: string | number
  name: string
  sku: string
  stock: number
  updatedAt?: string
}

export default function InventoryTable({ data }: { data: InventoryRow[] }) {
  const columns: ColumnDef<InventoryRow>[] = [
    { header: 'Product', accessorKey: 'name' },
    { header: 'SKU', accessorKey: 'sku' },
    { header: 'Current Stock', accessorKey: 'stock' },
    { header: 'Last Updated', accessorKey: 'updatedAt', cell: ({ getValue }) => getValue() || '-' },
    {
      header: 'Status',
      cell: ({ row }) => {
        const stock = row.original.stock
        const status = stock === 0 ? 'out' : stock < 10 ? 'low' : 'in'
        return <StatusBadge status={status} />
      },
    },
    {
      header: 'Actions',
      cell: () => (
        <div className="flex gap-2 text-gray-600">
          <button className="hover:text-pink-600">View</button>
          <button className="hover:text-pink-600">Edit</button>
        </div>
      ),
    },
  ]

  const table = useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() })

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead className="bg-pink-50 text-gray-600 ">
          {table.getHeaderGroups().map(hg => (
            <tr key={hg.id}>
              {hg.headers.map(h => (
                <th key={h.id} className="px-3 py-3 text-left font-medium text-xs uppercase tracking-wider">
                  {h.isPlaceholder ? null : flexRender(h.column.columnDef.header, h.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody className="divide-y divide-gray-200 ">
          {table.getRowModel().rows.map(r => (
            <tr key={r.id} className="hover:bg-gray-50 ">
              {r.getVisibleCells().map(c => (
                <td key={c.id} className="px-3 py-3">
                  {flexRender(c.column.columnDef.cell, c.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

