import { useState, useEffect, useCallback } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { Settings, Plus, Minus, AlertCircle } from 'lucide-react'
import Spinner from '../components/ui/Spinner'
import { useAuthStore } from '../store/auth'
import { fetchProducts, fetchWarehouses, fetchStockAdjustments, fetchInventory, createStockAdjustment, type Product, type Warehouse, type StockAdjustment } from '../lib/api'

const ADJUSTMENT_REASONS = [
  { value: 'DAMAGED', label: 'Damaged' },
  { value: 'LOST', label: 'Lost' },
  { value: 'FOUND', label: 'Found' },
  { value: 'EXPIRED', label: 'Expired' },
  { value: 'RECOUNT', label: 'Physical Count Correction' },
  { value: 'OTHER', label: 'Other' },
]

export default function StockAdjustments() {
  const token = useAuthStore(s => s.token) || undefined
  const [products, setProducts] = useState<Product[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [adjustments, setAdjustments] = useState<StockAdjustment[]>([])
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [inventory, setInventory] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const [formData, setFormData] = useState({ productId: 0, warehouseId: 0, delta: 0, reason: 'RECOUNT', reference: '' })
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const [prods, whs, adjs, inv] = await Promise.all([
        fetchProducts(token),
        fetchWarehouses(token),
        fetchStockAdjustments(token),
        fetchInventory(token),
      ])
      setProducts(prods)
      setWarehouses(whs)
      setAdjustments(adjs)
      setInventory(inv)
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Failed to load data')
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

  const getCurrentStock = () => {
    const inv = inventory.find(i => 
      i.id.productId === formData.productId && 
      i.id.warehouseId === formData.warehouseId
    )
    return inv?.quantity ?? 0
  }

  const getProductName = (productId: number) => {
    return products.find(p => p.id === productId)?.name || 'Unknown'
  }

  const getWarehouseName = (warehouseId: number) => {
    return warehouses.find(w => w.id === warehouseId)?.name || 'Unknown'
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.delta === 0) {
      alert('Adjustment amount cannot be zero')
      return
    }
    const currentStock = getCurrentStock()
    const newStock = currentStock + formData.delta
    if (newStock < 0) {
      alert(`Adjustment would result in negative inventory. Current: ${currentStock}`)
      return
    }
    setSubmitting(true)
    try {
      await createStockAdjustment({
        productId: formData.productId,
        warehouseId: formData.warehouseId,
        delta: formData.delta,
        reason: formData.reason,
        reference: formData.reference,
      }, token)
      await loadData()
      setFormData(prev => ({ ...prev, delta: 0, reference: '' }))
      alert('Adjustment recorded successfully!')
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Operation failed')
    } finally {
      setSubmitting(false)
    }
  }

  const todayAdjustments = adjustments.filter(a => {
    const adjDate = new Date(a.adjustedAt)
    const today = new Date()
    return adjDate.toDateString() === today.toDateString()
  })

  const positiveAdjustments = adjustments.filter(a => a.delta > 0).reduce((sum, a) => sum + a.delta, 0)
  const negativeAdjustments = adjustments.filter(a => a.delta < 0).reduce((sum, a) => sum + Math.abs(a.delta), 0)

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 ">Stock Adjustments</h1>
            <p className="text-sm text-slate-500 mt-1">Record inventory corrections and adjustments</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-lg border border-gray-200 bg-white p-4 ">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-pink-600 text-white grid place-items-center">
                  <Settings className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 ">Today's Adjustments</div>
                  <div className="text-2xl font-bold text-slate-900 ">{todayAdjustments.length}</div>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4 ">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-sky-600 text-white grid place-items-center">
                  <Plus className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 ">Positive Adjustments</div>
                  <div className="text-2xl font-bold text-sky-600 ">+{positiveAdjustments}</div>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4 ">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-gray-600 text-white grid place-items-center">
                  <Minus className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 ">Negative Adjustments</div>
                  <div className="text-2xl font-bold text-red-600 ">-{negativeAdjustments}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Adjustment Form */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Record Adjustment</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Product *</label>
                  <select
                    value={formData.productId}
                    onChange={(e) => setFormData(prev => ({ ...prev, productId: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                    required
                  >
                    {products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Warehouse *</label>
                  <select
                    value={formData.warehouseId}
                    onChange={(e) => setFormData(prev => ({ ...prev, warehouseId: Number(e.target.value) }))}
                    className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                    required
                  >
                    {warehouses.map(w => (
                      <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Adjustment Amount * <span className="text-xs text-slate-500">(Current: {getCurrentStock()})</span>
                  </label>
                  <input
                    type="number"
                    value={formData.delta}
                    onChange={(e) => setFormData(prev => ({ ...prev, delta: Number(e.target.value) }))}
                    placeholder="Use + for increase, - for decrease"
                    className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                    required
                  />
                  <p className="mt-1 text-xs text-slate-500 ">
                    New stock will be: {getCurrentStock() + formData.delta}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Reason *</label>
                  <select
                    value={formData.reason}
                    onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
                    className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                    required
                  >
                    {ADJUSTMENT_REASONS.map(r => (
                      <option key={r.value} value={r.value}>{r.label}</option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Reference/Notes</label>
                  <input
                    type="text"
                    value={formData.reference}
                    onChange={(e) => setFormData(prev => ({ ...prev, reference: e.target.value }))}
                    placeholder="e.g., Physical count discrepancy"
                    className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                  />
                </div>
              </div>
              {formData.delta !== 0 && getCurrentStock() + formData.delta < 0 && (
                <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-md">
                  <AlertCircle className="h-5 w-5 text-red-600 " />
                  <span className="text-sm text-red-600 ">This adjustment will result in negative inventory!</span>
                </div>
              )}
              <button 
                type="submit" 
                disabled={submitting || products.length === 0 || warehouses.length === 0 || formData.delta === 0}
                className="inline-flex items-center gap-2 px-6 py-2 rounded-md bg-pink-500 text-white font-medium hover:bg-pink-600 disabled:opacity-50"
              >
                <Settings className="h-4 w-4" />
                {submitting ? 'Recording...' : 'Record Adjustment'}
              </button>
            </form>
          </div>

          {/* Recent Adjustments */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 ">
              <h2 className="text-lg font-semibold text-slate-900 ">Recent Adjustments</h2>
            </div>
            {loading && (
              <div className="flex justify-center items-center py-16">
                <Spinner className="h-8 w-8 text-indigo-600" />
              </div>
            )}
            {!loading && (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50 ">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Date</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Product</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Warehouse</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Adjustment</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Reason</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Reference</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 ">
                    {adjustments.slice(0, 20).map((a) => (
                      <tr key={a.id} className="hover:bg-gray-50 ">
                        <td className="px-6 py-4 text-sm text-slate-600 ">
                          {new Date(a.adjustedAt).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-slate-900 ">{getProductName(a.productId)}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 ">{getWarehouseName(a.warehouseId)}</td>
                        <td className={`px-6 py-4 text-sm font-semibold ${
                          a.delta > 0 
                            ? 'text-green-600 '
                            : 'text-red-600 '
                        }`}>
                          {a.delta > 0 ? '+' : ''}{a.delta}
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-slate-100 text-slate-700 ">
                            {a.reason}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-600 ">{a.reference || '-'}</td>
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

