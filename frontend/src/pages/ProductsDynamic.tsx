import { useState, useEffect, useCallback } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { Search, Plus, Package, Edit, Trash2, X } from 'lucide-react'
import Spinner from '../components/ui/Spinner'
import { useAuthStore } from '../store/auth'
import { fetchProducts, fetchCategories, createProduct, updateProduct, deleteProduct, type Product, type Category } from '../lib/api'

export default function Products() {
  const token = useAuthStore(s => s.token) || undefined
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Product | null>(null)
  const [formData, setFormData] = useState<Product>({ name: '', sku: '', unitPrice: 0, reorderLevel: null, isActive: true, categoryId: null, supplierId: null })
  const [submitting, setSubmitting] = useState(false)
  const [deletingItem, setDeletingItem] = useState<Product | null>(null)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const [prods, cats] = await Promise.all([
        fetchProducts(token),
        fetchCategories(token),
      ])
      setProducts(prods)
      setCategories(cats)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadData()
  }, [loadData])

  const filteredData = products.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sku.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const openAddModal = () => {
    setEditingItem(null)
    setFormData({ name: '', sku: '', unitPrice: 0, reorderLevel: null, isActive: true, categoryId: categories[0]?.id ?? null, supplierId: null })
    setIsModalOpen(true)
  }

  const openEditModal = (item: Product) => {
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
        await updateProduct(editingItem.id, formData, token)
      } else {
        await createProduct(formData, token)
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
    try {
      await deleteProduct(deletingItem.id, token)
      await loadData()
      setDeletingItem(null)
    } catch (e) {
      alert(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  const getCategoryName = (catId?: number | null) => {
    if (!catId) return 'Uncategorized'
    return categories.find(c => c.id === catId)?.name ?? 'Unknown'
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 ">Products</h1>
              <p className="text-sm text-slate-500 mt-1">Manage your product catalog</p>
            </div>
            <button onClick={openAddModal} className="inline-flex items-center gap-2 rounded-md bg-pink-500 px-4 py-2 text-white font-medium hover:bg-pink-600">
              <Plus className="h-4 w-4" />
              Add Product
            </button>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
              />
            </div>
          </div>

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
              <table className="min-w-full">
                <thead className="bg-gray-50 ">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">SKU</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Reorder Level</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 ">
                  {filteredData.map((item) => (
                    <tr key={item.id} className="hover:bg-gray-50 ">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-indigo-100 grid place-items-center">
                            <Package className="h-5 w-5 text-pink-500 " />
                          </div>
                          <span className="text-sm font-medium text-slate-900 ">{item.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 ">{item.sku}</td>
                      <td className="px-6 py-4 text-sm text-slate-600 ">{getCategoryName(item.categoryId)}</td>
                      <td className="px-6 py-4 text-sm font-semibold text-slate-900 ">RWF {item.unitPrice?.toFixed(2) ?? '0.00'}</td>
                      <td className="px-6 py-4 text-sm text-slate-600 ">{item.reorderLevel ?? '-'}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${item.isActive ? 'bg-green-100 text-green-700 ' : 'bg-gray-100 text-gray-700 '}`}>
                          {item.isActive ? 'Active' : 'Inactive'}
                        </span>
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
            )}
          </div>
        </main>
        <Footer />
      </div>

      {/* Add/Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-slate-900 ">{editingItem ? 'Edit Product' : 'Add Product'}</h2>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Product Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">SKU</label>
                <input
                  type="text"
                  value={formData.sku}
                  onChange={(e) => setFormData(prev => ({ ...prev, sku: e.target.value }))}
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
                <select
                  value={formData.categoryId ?? ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, categoryId: e.target.value ? Number(e.target.value) : null }))}
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                >
                  <option value="">Uncategorized</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Unit Price</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.unitPrice ?? ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, unitPrice: Number(e.target.value) }))}
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Reorder Level</label>
                <input
                  type="number"
                  value={formData.reorderLevel ?? ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, reorderLevel: e.target.value ? Number(e.target.value) : null }))}
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 "
                />
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={formData.isActive ?? true}
                  onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  className="rounded border-gray-300 text-pink-500 focus:ring-pink-500"
                />
                <label htmlFor="isActive" className="text-sm font-medium text-slate-700 ">Active</label>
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
            <h2 className="text-xl font-bold text-slate-900 mb-4">Delete Product</h2>
            <p className="text-slate-600 mb-6">
              Are you sure you want to delete {deletingItem.name}? This action cannot be undone.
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

