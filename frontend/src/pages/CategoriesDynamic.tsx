import { useState, useEffect, useCallback } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { Plus, Edit, Trash2, Folder, X } from 'lucide-react'
import Spinner from '../components/ui/Spinner'
import { useAuthStore } from '../store/auth'
import { fetchCategories, fetchProducts, createCategory, updateCategory, deleteCategory, type Category, type Product } from '../lib/api'

export default function Categories() {
  const token = useAuthStore(s => s.token) || undefined
  const [categories, setCategories] = useState<Category[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Category | null>(null)
  const [formData, setFormData] = useState<Category>({ name: '', description: '' })
  const [submitting, setSubmitting] = useState(false)
  const [deletingItem, setDeletingItem] = useState<Category | null>(null)

  const loadData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const [cats, prods] = await Promise.all([
        fetchCategories(token),
        fetchProducts(token),
      ])
      setCategories(cats)
      setProducts(prods)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadData()
  }, [loadData])

  const getProductCount = (catId?: number) => {
    if (!catId) return 0
    return products.filter(p => p.categoryId === catId).length
  }

  const openAddModal = () => {
    setEditingItem(null)
    setFormData({ name: '', description: '' })
    setIsModalOpen(true)
  }

  const openEditModal = (item: Category) => {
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
        await updateCategory(editingItem.id, formData, token)
      } else {
        await createCategory(formData, token)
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
    const productCount = getProductCount(deletingItem.id)
    if (productCount > 0) {
      alert(`Cannot delete category with ${productCount} products. Please reassign or delete the products first.`)
      setDeletingItem(null)
      return
    }
    try {
      await deleteCategory(deletingItem.id, token)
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
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Categories</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Organize products into categories</p>
            </div>
            <button onClick={openAddModal} className="inline-flex items-center gap-2 rounded-md bg-indigo-600 px-4 py-2 text-white font-medium hover:bg-indigo-700">
              <Plus className="h-4 w-4" />
              Add Category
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
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((category) => (
                <div key={category.id} className="rounded-lg border border-gray-200 bg-white p-6 dark:bg-slate-900 dark:border-slate-800 hover:shadow-lg transition">
                  <div className="flex items-start justify-between mb-4">
                    <div className="h-12 w-12 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 grid place-items-center">
                      <Folder className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => openEditModal(category)} className="p-1 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-900/20 rounded">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button onClick={() => setDeletingItem(category)} className="p-1 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">{category.name}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{category.description || 'No description'}</p>
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-slate-700">
                    <span className="text-sm text-slate-600 dark:text-slate-400">{getProductCount(category.id)} products</span>
                    <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400">
                      Active
                    </span>
                  </div>
                </div>
              ))}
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
              <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">{editingItem ? 'Edit Category' : 'Add Category'}</h2>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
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
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-4">Delete Category</h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              Are you sure you want to delete {deletingItem.name}? This action cannot be undone.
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
