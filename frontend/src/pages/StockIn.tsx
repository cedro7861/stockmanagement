import { useState, useEffect, useCallback } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { Plus, Package, TrendingUp, Calendar } from 'lucide-react'
import Spinner from '../components/ui/Spinner'
import { useAuthStore } from '../store/auth'
import { fetchProducts, fetchWarehouses, fetchStockMovements, createStockMovement, type Product, type Warehouse, type StockMovement } from '../lib/api'

export default function StockIn() {
  const token = useAuthStore(s => s.token) || undefined
  const [products, setProducts] = useState<Product[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({ productId: 0, warehouseId: 0, quantity: 0, reference: '', notes: '' })
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const [prods, whs, movs] = await Promise.all([
        fetchProducts(token),
        fetchWarehouses(token),
        fetchStockMovements(token),
      ])
      setProducts(prods)
      setWarehouses(whs)
      setMovements(movs.filter(m => m.type === 'IN'))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    if (products.length > 0 && warehouses.length > 0) {
      setFormData(prev => ({ ...prev, productId: products[0].id!, warehouseId: warehouses[0].id! }))
    }
  }, [products, warehouses])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.quantity <= 0) {
      alert('Quantity must be greater than 0')
      return
    }
    setSubmitting(true)
    try {
      await createStockMovement({
        productId: formData.productId,
        warehouseId: formData.warehouseId,
        quantity: formData.quantity,
        type: 'IN',
        reference: formData.reference,
        notes: formData.notes,
      }, token)
      await loadData()
      setFormData(prev => ({ ...prev, quantity: 0, reference: '', notes: '' }))
      alert('Stock received successfully!')
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Operation failed')
    } finally {
      setSubmitting(false)
    }
  }

  const todayMovements = movements.filter(m => {
    const movDate = new Date(m.movementDate)
    const today = new Date()
    return movDate.toDateString() === today.toDateString()
  })

  const todayTotal = todayMovements.reduce((sum, m) => sum + m.quantity, 0)

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Stock In</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Receive and record incoming stock</p>
          </div>

          {/* Error Display */}
          {error && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:bg-red-900/20 dark:border-red-800">
              <div className="flex items-start gap-3">
                <div className="text-red-600 dark:text-red-400 font-medium">Error:</div>
                <div className="text-red-700 dark:text-red-300">{error}</div>
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-lg border border-gray-200 bg-white p-4 dark:bg-slate-900 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-green-600 text-white grid place-items-center">
                  <TrendingUp className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">Today's Received</div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{todayTotal}</div>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4 dark:bg-slate-900 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-blue-600 text-white grid place-items-center">
                  <Package className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">Transactions Today</div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{todayMovements.length}</div>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4 dark:bg-slate-900 dark:border-slate-800">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-indigo-600 text-white grid place-items-center">
                  <Calendar className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 dark:text-slate-400">Total Received</div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{movements.reduce((sum, m) => sum + m.quantity, 0)}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Stock In Form */}
          <div className="bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-800 p-6">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">Receive Stock</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Product *</label>
                  <select
                    value={formData.productId}
                    onChange={(e) => setFormData(prev => ({ ...prev, productId: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
                    required
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Warehouse *</label>
                  <select
                    value={formData.warehouseId}
                    onChange={(e) => setFormData(prev => ({ ...prev, warehouseId: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
                    required
                  >
                    {warehouses.map(w => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Quantity *</label>
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData(prev => ({ ...prev, quantity: Number(e.target.value) }))}
                    min="1"
                    className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Reference (PO, Invoice)</label>
                  <input
                    type="text"
                    value={formData.reference}
                    onChange={(e) => setFormData(prev => ({ ...prev, reference: e.target.value }))}
                    placeholder="e.g., PO-12345"
                    className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                  placeholder="Additional notes..."
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
                />
              </div>
              <button 
                type="submit" 
                disabled={submitting || products.length === 0 || warehouses.length === 0}
                className="inline-flex items-center gap-2 px-6 py-2 rounded-md bg-green-600 text-white font-medium hover:bg-green-700 disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                {submitting ? 'Receiving...' : 'Receive Stock'}
              </button>
            </form>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-800 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-slate-800">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Recent Stock In</h2>
            </div>
            {loading && (
              <div className="flex justify-center items-center py-16">
                <Spinner className="h-8 w-8 text-indigo-600" />
              </div>
            )}
            {!loading && (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50 dark:bg-slate-800">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">Product</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">Warehouse</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">Quantity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">Reference</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {movements.slice(0, 20).map((m) => (
                      <tr key={m.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                          {new Date(m.movementDate).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-slate-100">{m.product.name}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{m.warehouse.name}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-green-600 dark:text-green-400">+{m.quantity}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{m.reference || '-'}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{m.notes || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </div>
  )
}
