import { useState, useEffect, useCallback } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { Minus, Package, TrendingDown, Calendar, DollarSign } from 'lucide-react'
import Spinner from '../components/ui/Spinner'
import { useAuthStore } from '../store/auth'
import { fetchProducts, fetchWarehouses, fetchStockMovements, fetchInventory, createStockMovement, type Product, type Warehouse, type StockMovement, type Inventory } from '../lib/api'
import { useMemo } from 'react'

export default function StockOut() {
  const token = useAuthStore(s => s.token) || undefined
  const [products, setProducts] = useState<Product[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [movements, setMovements] = useState<StockMovement[]>([])
  const [inventory, setInventory] = useState<Inventory[]>([])
  const [loading, setLoading] = useState(true)
  
  const [formData, setFormData] = useState({ productId: 0, warehouseId: 0, quantity: 0, reference: '', notes: '' })
  const [submitting, setSubmitting] = useState(false)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      const [prods, whs, movs, inv] = await Promise.all([
        fetchProducts(token),
        fetchWarehouses(token),
        fetchStockMovements(token),
        fetchInventory(token),
      ])
      setProducts(prods)
      setWarehouses(whs)
      setMovements(movs.filter(m => m.type === 'OUT'))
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

  const getAvailableStock = () => {
    const inv = inventory.find(i => 
      i.id.productId === formData.productId && 
      i.id.warehouseId === formData.warehouseId
    )
    return inv?.quantity ?? 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (formData.quantity <= 0) {
      alert('Quantity must be greater than 0')
      return
    }
    const availableStock = getAvailableStock()
    if (formData.quantity > availableStock) {
      alert(`Insufficient stock! Available: ${availableStock}`)
      return
    }
    setSubmitting(true)
    try {
      await createStockMovement({
        productId: formData.productId,
        warehouseId: formData.warehouseId,
        quantity: formData.quantity,
        type: 'OUT',
        reference: formData.reference,
        notes: formData.notes,
      }, token)
      await loadData()
      setFormData(prev => ({ ...prev, quantity: 0, reference: '', notes: '' }))
      alert('Stock issued successfully!')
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

  const totalStockValue = useMemo(() => {
    const productById = new Map(products.map(pr => [pr.id, pr]))
    let total = 0
    for (const it of inventory) {
      const pr = productById.get(it.id.productId)
      const qty = it.quantity ?? 0
      const price = pr?.unitPrice ?? 0
      total += qty * price
    }
    return new Intl.NumberFormat('rw-RW', { style: 'currency', currency: 'RWF' }).format(total)
  }, [inventory, products])

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 ">Stock Out</h1>
            <p className="text-sm text-slate-500 mt-1">Issue and record outgoing stock</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-lg border border-gray-200 bg-white p-4 ">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-pink-600 text-white grid place-items-center">
                  <TrendingDown className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 ">Today's Issued</div>
                  <div className="text-2xl font-bold text-slate-900 ">{todayTotal}</div>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4 ">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-orange-600 text-white grid place-items-center">
                  <Package className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 ">Transactions Today</div>
                  <div className="text-2xl font-bold text-slate-900 ">{todayMovements.length}</div>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4 ">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-purple-600 text-white grid place-items-center">
                  <Calendar className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 ">Total Issued</div>
                  <div className="text-2xl font-bold text-slate-900 ">{movements.reduce((sum, m) => sum + m.quantity, 0)}</div>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4 ">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-indigo-600 text-white grid place-items-center">
                  <DollarSign className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 ">Total Stock Value</div>
                  <div className="text-2xl font-bold text-slate-900 ">{totalStockValue}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Stock Out Form */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-slate-900 mb-4">Issue Stock</h2>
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
                    Quantity * <span className="text-xs text-slate-500">(Available: {getAvailableStock()})</span>
                  </label>
                  <input
                    type="number"
                    value={formData.quantity}
                    onChange={(e) => setFormData(prev => ({ ...prev, quantity: Number(e.target.value) }))}
                    min="1"
                    max={getAvailableStock()}
                    className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Reference (SO, DO)</label>
                  <input
                    type="text"
                    value={formData.reference}
                    onChange={(e) => setFormData(prev => ({ ...prev, reference: e.target.value }))}
                    placeholder="e.g., SO-12345"
                    className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                  placeholder="Additional notes..."
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                />
              </div>
              <button 
                type="submit" 
                disabled={submitting || products.length === 0 || warehouses.length === 0 || getAvailableStock() === 0}
                className="inline-flex items-center gap-2 px-6 py-2 rounded-md bg-pink-600 text-white font-medium hover:bg-red-700 disabled:opacity-50"
              >
                <Minus className="h-4 w-4" />
                {submitting ? 'Issuing...' : 'Issue Stock'}
              </button>
            </form>
          </div>

          {/* Recent Transactions */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="p-4 border-b border-gray-200 ">
              <h2 className="text-lg font-semibold text-slate-900 ">Recent Stock Out</h2>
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
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Quantity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Reference</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 ">
                    {movements.slice(0, 20).map((m) => (
                      <tr key={m.id} className="hover:bg-gray-50 ">
                        <td className="px-6 py-4 text-sm text-slate-600 ">
                          {new Date(m.movementDate).toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-slate-900 ">{m.product.name}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 ">{m.warehouse.name}</td>
                        <td className="px-6 py-4 text-sm font-semibold text-red-600 ">-{m.quantity}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 ">{m.reference || '-'}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 ">{m.notes || '-'}</td>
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

