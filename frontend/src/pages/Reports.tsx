import { useState } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { FileDown, Package, Warehouse, TrendingUp } from 'lucide-react'
import Spinner from '../components/ui/Spinner'
import { useAuthStore } from '../store/auth'
import { fetchStockMovements, fetchInventory, fetchProducts, fetchWarehouses } from '../lib/api'
import { downloadCSV, downloadExcel, flattenForExport } from '../lib/exportUtils'

type ReportType = 'movements' | 'inventory' | 'products' | 'warehouses' | null

export default function Reports() {
  const token = useAuthStore(s => s.token) || undefined
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const reports = [
    {
      id: 'movements' as const,
      title: 'Stock Movements Report',
      description: 'All stock IN/OUT movements with details',
      icon: TrendingUp,
      color: 'indigo'
    },
    {
      id: 'inventory' as const,
      title: 'Current Inventory Report',
      description: 'Current stock levels across all warehouses',
      icon: Package,
      color: 'green'
    },
    {
      id: 'products' as const,
      title: 'Products Report',
      description: 'Complete list of all products',
      icon: Package,
      color: 'blue'
    },
    {
      id: 'warehouses' as const,
      title: 'Warehouses Report',
      description: 'All warehouse locations and details',
      icon: Warehouse,
      color: 'purple'
    }
  ]

  const handleExport = async (format: 'csv' | 'excel', reportId: ReportType) => {
    if (!reportId) return
    
    try {
      setLoading(true)
      setError(null)
      let data: unknown[] = []
      let filename = ''

      switch (reportId) {
        case 'movements': {
          const movements = await fetchStockMovements(token)
          data = movements.map(m => ({
            id: m.id,
            date: new Date(m.movementDate).toLocaleString(),
            type: m.type,
            product: m.product.name,
            sku: m.product.sku,
            warehouse: m.warehouse.name,
            quantity: m.quantity,
            reference: m.reference || '',
            notes: m.notes || '',
            createdAt: new Date(m.createdAt).toLocaleString()
          }))
          filename = 'stock-movements-report'
          break
        }
        case 'inventory': {
          const inventory = await fetchInventory(token)
          data = inventory.map(inv => ({
            warehouseId: inv.id.warehouseId,
            productId: inv.id.productId,
            quantity: inv.quantity
          }))
          filename = 'inventory-report'
          break
        }
        case 'products': {
          const products = await fetchProducts(token)
          data = products.map(p => ({
            id: p.id,
            name: p.name,
            sku: p.sku,
            unitPrice: p.unitPrice || '',
            reorderLevel: p.reorderLevel || '',
            isActive: p.isActive ? 'Yes' : 'No',
            categoryId: p.categoryId || '',
            supplierId: p.supplierId || ''
          }))
          filename = 'products-report'
          break
        }
        case 'warehouses': {
          const warehouses = await fetchWarehouses(token)
          data = warehouses.map(w => ({
            id: w.id,
            name: w.name,
            location: w.location || ''
          }))
          filename = 'warehouses-report'
          break
        }
      }

      const exportData = flattenForExport(data as Record<string, unknown>[])
      if (format === 'csv') {
        downloadCSV(exportData, filename)
      } else {
        downloadExcel(exportData, filename)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to export report')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Reports</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Generate and export various system reports</p>
          </div>

          {error && (
            <div className="p-4 rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reports.map(report => (
              <div 
                key={report.id}
                className="bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-800 p-6 space-y-4"
              >
                <div className="flex items-start gap-4">
                  <div className={`h-12 w-12 rounded-lg bg-${report.color}-100 dark:bg-${report.color}-900/30 grid place-items-center flex-shrink-0`}>
                    <report.icon className={`h-6 w-6 text-${report.color}-600 dark:text-${report.color}-400`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{report.title}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{report.description}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2 pt-4 border-t border-gray-200 dark:border-slate-800">
                  <button
                    onClick={() => handleExport('csv', report.id)}
                    disabled={loading}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-indigo-600 hover:bg-indigo-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <Spinner className="h-4 w-4" />
                    ) : (
                      <FileDown className="h-4 w-4" />
                    )}
                    Export CSV
                  </button>
                  <button
                    onClick={() => handleExport('excel', report.id)}
                    disabled={loading}
                    className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-green-600 hover:bg-green-700 text-white disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <Spinner className="h-4 w-4" />
                    ) : (
                      <FileDown className="h-4 w-4" />
                    )}
                    Export Excel
                  </button>
                </div>
              </div>
            ))}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}
