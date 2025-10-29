import { useState, useEffect, useMemo, useCallback } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { Search, Download, Plus, Package, AlertTriangle, Edit, Trash2, X } from 'lucide-react'
import StatusBadge from '../components/badges/StatusBadge'
import Spinner from '../components/ui/Spinner'
import { useAuthStore } from '../store/auth'
import { fetchInventory, fetchProducts, fetchWarehouses, createInventory, updateInventory, deleteInventory, type Inventory, type Product, type Warehouse } from '../lib/api'

interface InventoryRow {
  warehouseId: number
  productId: number
  product: string
  sku: string
  warehouse: string
  quantity: number
  reorderLevel: number | null
  status: 'in' | 'low' | 'out'
}

export default function Inventory() {
  const token = useAuthStore(s => s.token) || undefined
  const [inventory, setInventory] = useState<Inventory[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedWarehouse, setSelectedWarehouse] = useState('all')
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<InventoryRow | null>(null)
  const [formData, setFormData] = useState({ warehouseId: 0, productId: 0, quantity: 0 })
  const [submitting, setSubmitting] = useState(false)
  
  // Delete confirmation
  const [deletingItem, setDeletingItem] = useState<InventoryRow | null>(null)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const [inv, prods, whs] = await Promise.all([
        fetchInventory(token),
        fetchProducts(token),
        fetchWarehouses(token),
      ])
      setInventory(inv)
      setProducts(prods)
      setWarehouses(whs)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadData()
  }, [loadData])

  const rows: InventoryRow[] = useMemo(() => {
    const productById = new Map(products.map(p => [p.id, p]))
    const warehouseById = new Map(warehouses.map(w => [w.id, w]))
    
    return inventory.map(item => {
      const product = productById.get(item.id.productId)
      const warehouse = warehouseById.get(item.id.warehouseId)
      const qty = item.quantity ?? 0
      const reorder = product?.reorderLevel ?? null
      
      let status: 'in' | 'low' | 'out' = 'in'
      if (qty === 0) status = 'out'
      else if (reorder != null && qty < reorder) status = 'low'
      
      return {
        warehouseId: item.id.warehouseId,
        productId: item.id.productId,
        product: product?.name ?? `Product #${item.id.productId}`,
        sku: product?.sku ?? '-',
        warehouse: warehouse?.name ?? `Warehouse #${item.id.warehouseId}`,
        quantity: qty,
        reorderLevel: reorder,
        status,
      }
    })
  }, [inventory, products, warehouses])

  const filteredData = useMemo(() => {
    return rows.filter(item => {
      const matchesSearch = item.product.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            item.sku.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesWarehouse = selectedWarehouse === 'all' || item.warehouse === selectedWarehouse
      return matchesSearch && matchesWarehouse
    })
  }, [rows, searchTerm, selectedWarehouse])

  const totalItems = rows.length
  const lowStockItems = rows.filter(i => i.status === 'low').length
  const outOfStockItems = rows.filter(i => i.status === 'out').length

  const openAddModal = () => {
    setEditingItem(null)
    setFormData({ warehouseId: warehouses[0]?.id ?? 0, productId: products[0]?.id ?? 0, quantity: 0 })
    setIsModalOpen(true)
  }

  const openEditModal = (item: InventoryRow) => {
    setEditingItem(item)
    setFormData({ warehouseId: item.warehouseId, productId: item.productId, quantity: item.quantity })
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingItem(null)
    setFormData({ warehouseId: 0, productId: 0, quantity: 0 })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      if (editingItem) {
        await updateInventory(formData, token)
      } else {
        await createInventory(formData, token)
      }
      await loadData()
      closeModal()
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Operation failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deletingItem) return
    try {
      await deleteInventory(deletingItem.warehouseId, deletingItem.productId, token)
      await loadData()
      setDeletingItem(null)
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 ">Inventory Management</h1>
              <p className="text-sm text-slate-500 mt-1">Track and manage stock levels across warehouses</p>
            </div>
            <button onClick={openAddModal} className="inline-flex items-center gap-2 rounded-md bg-pink-500 px-4 py-2 text-white font-medium hover:bg-pink-600">
              <Plus className="h-4 w-4" />
              Add Stock
            </button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-lg border border-gray-200 bg-white p-4 ">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-indigo-600 text-white grid place-items-center">
                  <Package className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 ">Total Items</div>
                  <div className="text-2xl font-bold text-slate-900 ">{totalItems}</div>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4 ">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-amber-500 text-white grid place-items-center">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 ">Low Stock</div>
                  <div className="text-2xl font-bold text-slate-900 ">{lowStockItems}</div>
                </div>
              </div>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4 ">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-lg bg-red-600 text-white grid place-items-center">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <div>
                  <div className="text-sm text-slate-500 ">Out of Stock</div>
                  <div className="text-2xl font-bold text-slate-900 ">{outOfStockItems}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search by product name or SKU..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                />
              </div>
              <select
                value={selectedWarehouse}
                onChange={(e) => setSelectedWarehouse(e.target.value)}
                className="px-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
              >
                <option value="all">All Warehouses</option>
                {warehouses.map(wh => (
                  <option key={wh.id} value={wh.name}>{wh.name}</option>
                ))}
              </select>
              <button className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 ">
                <Download className="h-4 w-4" />
                Export
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            {loading && (
              <div className="flex justify-center items-center py-16">
                <Spinner className="h-8 w-8 text-indigo-600" />
              </div>
            )}
            {error && (
              <div className="p-4 text-center text-red-600 ">{error}</div>
            )}
            {!loading && !error && (
              <div className="overflow-x-auto">
                <table className="min-w-full">
                  <thead className="bg-gray-50 ">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Product</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">SKU</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Warehouse</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Quantity</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Reorder Level</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Status</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 ">
                    {filteredData.map((item) => (
                      <tr key={`${item.warehouseId}-${item.productId}`} className="hover:bg-gray-50 ">
                        <td className="px-6 py-4 text-sm font-medium text-slate-900 ">{item.product}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 ">{item.sku}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 ">{item.warehouse}</td>
                        <td className="px-6 py-4 text-sm text-slate-900 font-semibold">{item.quantity}</td>
                        <td className="px-6 py-4 text-sm text-slate-600 ">{item.reorderLevel ?? '-'}</td>
                        <td className="px-6 py-4">
                          <StatusBadge status={item.status} />
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            <button onClick={() => openEditModal(item)} className="p-1 text-pink-500 hover:bg-pink-50 rounded">
                              <Edit className="h-4 w-4" />
                            </button>
                            <button onClick={() => setDeletingItem(item)} className="p-1 text-red-600 hover:bg-red-50 rounded">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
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

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900 ">{editingItem ? 'Edit Stock' : 'Add Stock'}</h2>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Product</label>
                <select
                  value={formData.productId}
                  onChange={(e) => setFormData(prev => ({ ...prev, productId: Number(e.target.value) }))}
                  disabled={!!editingItem}
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                  required
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Warehouse</label>
                <select
                  value={formData.warehouseId}
                  onChange={(e) => setFormData(prev => ({ ...prev, warehouseId: Number(e.target.value) }))}
                  disabled={!!editingItem}
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                  required
                >
                  {warehouses.map(w => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Quantity</label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData(prev => ({ ...prev, quantity: Number(e.target.value) }))}
                  min="0"
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                  required
                />
              </div>
              <div className="flex gap-2 pt-4">
                <button type="button" onClick={closeModal} className="flex-1 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 ">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="flex-1 px-4 py-2 rounded-md bg-pink-500 text-white font-medium hover:bg-pink-600 disabled:opacity-50">
                  {submitting ? 'Saving...' : editingItem ? 'Update' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      {deletingItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Delete Stock Entry</h2>
            <p className="text-slate-600 mb-6">
              Are you sure you want to delete {deletingItem.product} from {deletingItem.warehouse}? This action cannot be undone.
            </p>
            <div className="flex gap-2">
              <button onClick={() => setDeletingItem(null)} className="flex-1 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 ">
                Cancel
              </button>
              <button onClick={handleDelete} className="flex-1 px-4 py-2 rounded-md bg-red-600 text-white font-medium hover:bg-red-700">
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

