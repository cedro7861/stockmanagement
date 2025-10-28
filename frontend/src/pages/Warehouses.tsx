import { useState, useEffect, useCallback } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { Plus, Edit, Trash2, Warehouse as WarehouseIcon, MapPin, X, Package } from 'lucide-react'
import Spinner from '../components/ui/Spinner'
import { useAuthStore } from '../store/auth'
import { fetchWarehouses, fetchInventory, createWarehouse, updateWarehouse, deleteWarehouse, type Warehouse, type Inventory } from '../lib/api'

export default function Warehouses() {
  const token = useAuthStore(s => s.token) || undefined
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [inventory, setInventory] = useState<Inventory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Warehouse | null>(null)
  const [formData, setFormData] = useState<Warehouse>({ name: '', location: '' })
  const [submitting, setSubmitting] = useState(false)
  const [deletingItem, setDeletingItem] = useState<Warehouse | null>(null)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const [whs, inv] = await Promise.all([
        fetchWarehouses(token),
        fetchInventory(token),
      ])
      setWarehouses(whs)
      setInventory(inv)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadData()
  }, [loadData])

  const getInventoryCount = (warehouseId?: number) => {
    if (!warehouseId) return 0
    return inventory.filter(i => i.id.warehouseId === warehouseId).length
  }

  const getTotalStock = (warehouseId?: number) => {
    if (!warehouseId) return 0
    return inventory
      .filter(i => i.id.warehouseId === warehouseId)
      .reduce((sum, i) => sum + (i.quantity ?? 0), 0)
  }

  const openAddModal = () => {
    setEditingItem(null)
    setFormData({ name: '', location: '' })
    setIsModalOpen(true)
  }

  const openEditModal = (item: Warehouse) => {
    setEditingItem(item)
    setFormData({ ...item })
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingItem(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      if (editingItem && editingItem.id) {
        await updateWarehouse(editingItem.id, formData, token)
      } else {
        await createWarehouse(formData, token)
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
    if (!deletingItem || !deletingItem.id) return
    const inventoryCount = getInventoryCount(deletingItem.id)
    if (inventoryCount > 0) {
      alert(`Cannot delete warehouse with ${inventoryCount} inventory items. Please move or remove the inventory first.`)
      setDeletingItem(null)
      return
    }
    try {
      await deleteWarehouse(deletingItem.id, token)
      await loadData()
      setDeletingItem(null)
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Warehouse Management</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage warehouse locations and storage facilities</p>
            </div>
            <button onClick={openAddModal} className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-white font-medium hover:bg-indigo-700">
              <Plus className="h-4 w-4" />
              Add Warehouse
            </button>
          </div>

          {loading && (
            <div className="flex justify-center items-center py-16">
              <Spinner className="h-8 w-8 text-indigo-600" />
            </div>
          )}
          {error && (
            <div className="p-4 text-center text-red-600 dark:text-red-400">{error}</div>
          )}
          {!loading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {warehouses.map((warehouse) => {
                const invCount = getInventoryCount(warehouse.id)
                const totalStock = getTotalStock(warehouse.id)
                
                return (
                  <div key={warehouse.id} className="rounded-lg border border-gray-200 bg-white dark:bg-slate-900 dark:border-slate-800 overflow-hidden hover:shadow-lg transition">
                    <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-6 text-white">
                      <div className="flex items-start justify-between mb-4">
                        <div className="h-12 w-12 rounded-lg bg-white/20 backdrop-blur grid place-items-center">
                          <WarehouseIcon className="h-6 w-6" />
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => openEditModal(warehouse)} className="p-1.5 bg-white/20 hover:bg-white/30 rounded backdrop-blur">
                            <Edit className="h-4 w-4" />
                          </button>
                          <button onClick={() => setDeletingItem(warehouse)} className="p-1.5 bg-white/20 hover:bg-white/30 rounded backdrop-blur">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      <h3 className="text-xl font-bold mb-2">{warehouse.name}</h3>
                      <div className="flex items-center gap-2 text-white/80 text-sm">
                        <MapPin className="h-4 w-4" />
                        <span>{warehouse.location || 'No location specified'}</span>
                      </div>
                    </div>
                    
                    <div className="p-6 space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="text-center p-3 rounded-lg bg-gray-50 dark:bg-slate-800">
                          <div className="flex items-center justify-center gap-2 text-slate-500 dark:text-slate-400 text-xs mb-1">
                            <Package className="h-3 w-3" />
                            <span>Items</span>
                          </div>
                          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{invCount}</div>
                        </div>
                        <div className="text-center p-3 rounded-lg bg-gray-50 dark:bg-slate-800">
                          <div className="text-slate-500 dark:text-slate-400 text-xs mb-1">Total Stock</div>
                          <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">{totalStock}</div>
                        </div>
                      </div>
                      
                      <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                        <span className="inline-flex px-3 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                          Active
                        </span>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {!loading && !error && warehouses.length === 0 && (
            <div className="text-center py-16">
              <WarehouseIcon className="h-16 w-16 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">No Warehouses Yet</h3>
              <p className="text-slate-500 dark:text-slate-400 mb-6">Get started by adding your first warehouse location.</p>
              <button onClick={openAddModal} className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-white font-medium hover:bg-indigo-700">
                <Plus className="h-4 w-4" />
                Add Your First Warehouse
              </button>
            </div>
          )}
        </main>
        <Footer />
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{editingItem ? 'Edit Warehouse' : 'Add Warehouse'}</h2>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Warehouse Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Main Warehouse, Distribution Center A"
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Location/Address</label>
                <textarea
                  value={formData.location}
                  onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="e.g., 123 Industrial Blvd, City, State 12345"
                  rows={3}
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
                />
              </div>
              <div className="flex gap-2 pt-4">
                <button type="button" onClick={closeModal} className="flex-1 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-800 dark:text-slate-200">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="flex-1 px-4 py-2 rounded-md bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50">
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
          <div className="bg-white dark:bg-slate-900 rounded-lg max-w-md w-full p-6">
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4">Delete Warehouse</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Are you sure you want to delete <strong>{deletingItem.name}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-2">
              <button onClick={() => setDeletingItem(null)} className="flex-1 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-800 dark:text-slate-200">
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
