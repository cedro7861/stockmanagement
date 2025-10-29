import { useEffect, useMemo, useState } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import KPICard from '../components/kpi/KPICard'
import InventoryTable, { type InventoryRow } from '../components/inventory/InventoryTable'
import { Package, AlertTriangle, Ban, DollarSign, Activity, TrendingUp, BarChart3 } from 'lucide-react'
import { fetchInventory, fetchProducts, fetchPurchaseOrders, type Inventory as Inv, type Product, type PurchaseOrder } from '../lib/api'
import { useAuthStore } from '../store/auth'
import Spinner from '../components/ui/Spinner'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'

export default function Dashboard() {
  const token = useAuthStore(s => s.token) || undefined
  const [products, setProducts] = useState<Product[]>([])
  const [inventory, setInventory] = useState<Inv[]>([])
  const [orders, setOrders] = useState<PurchaseOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        setLoading(true)
        setError(null)
        const [p, inv, po] = await Promise.all([
          fetchProducts(token),
          fetchInventory(token),
          fetchPurchaseOrders(token),
        ])
        if (!mounted) return
        setProducts(p)
        setInventory(inv)
        setOrders(po)
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Failed to load dashboard data'
        setError(msg)
      }
      finally { setLoading(false) }
    })()
    return () => { mounted = false }
  }, [token])

  const rows: InventoryRow[] = useMemo(() => {
    const productById = new Map(products.map(pr => [pr.id, pr]))
    return inventory.map(it => {
      const pr = productById.get(it.id.productId)
      return {
        id: `${it.id.warehouseId}-${it.id.productId}`,
        name: pr?.name ?? `#${it.id.productId}`,
        sku: pr?.sku ?? '-'
        ,
        stock: it.quantity ?? 0,
        updatedAt: undefined,
      }
    })
  }, [inventory, products])

  const { totalValue, lowCount, outCount, pending } = useMemo(() => {
    const productById = new Map(products.map(pr => [pr.id, pr]))
    let total = 0
    let low = 0
    let out = 0
    for (const it of inventory) {
      const pr = productById.get(it.id.productId)
      const qty = it.quantity ?? 0
      const price = pr?.unitPrice ?? 0
      total += qty * price
      if (qty === 0) out++
      const reorder = pr?.reorderLevel ?? null
      if (reorder != null && qty < reorder && qty > 0) low++
    }
    const pendingOrders = orders.filter(o => (o.status ?? '').toUpperCase() === 'PENDING').length || orders.length
    return { totalValue: total, lowCount: low, outCount: out, pending: pendingOrders }
  }, [inventory, products, orders])

  const totalValueFormatted = useMemo(
    () => new Intl.NumberFormat('rw-RW', { style: 'currency', currency: 'RWF', currencyDisplay: 'code' }).format(totalValue),
    [totalValue]
  )

  const topProductsByQuantity = useMemo(() => {
    const productById = new Map(products.map(pr => [pr.id, pr]))
    return inventory
      .map(it => ({
        name: productById.get(it.id.productId)?.name ?? `Product #${it.id.productId}`,
        quantity: it.quantity ?? 0,
        productId: it.id.productId
      }))
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, 8)
  }, [inventory, products])

  const topProductsByValue = useMemo(() => {
    const productById = new Map(products.map(pr => [pr.id, pr]))
    return inventory
      .map(it => {
        const product = productById.get(it.id.productId)
        const value = (it.quantity ?? 0) * (product?.unitPrice ?? 0)
        return {
          name: product?.name ?? `Product #${it.id.productId}`,
          value: value,
          productId: it.id.productId
        }
      })
      .filter(item => item.value > 0)
      .sort((a, b) => b.value - a.value)
      .slice(0, 8)
  }, [inventory, products])

  const CHART_COLORS = ['#EC4899', '#D946EF', '#4F46E5', '#4338CA', '#10B981', '#F59E0B', '#DC2626', '#84cc16']

  return (
    <div className="min-h-screen bg-pink-50 text-gray-800 flex ">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-6 space-y-6">
          {loading && (
            <div className="flex items-center justify-center py-16">
              <Spinner className="h-8 w-8 text-pink-600" />
            </div>
          )}
          {error && (
            <div className="rounded-md bg-red-50 text-red-700 px-3 py-2 text-sm border border-red-200">
              {error}
            </div>
          )}
          {!loading && !error && (
            <>
              <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <KPICard title="Total Stock Value" value={totalValueFormatted} icon={DollarSign} iconClassName="bg-pink-500 text-white" />
                <KPICard title="Low Stock Items" value={lowCount} icon={AlertTriangle} iconClassName="bg-amber-500 text-white" />
                <KPICard title="Out-of-Stock" value={outCount} icon={Ban} iconClassName="bg-red-600 text-white" />
                <KPICard title="Pending Orders" value={pending} icon={Package} iconClassName="bg-pink-500 text-white" />
              </section>

              <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg border border-pink-100 bg-white p-6 shadow-sm ">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle className="h-5 w-5 text-amber-500" />
                    <h2 className="text-lg font-semibold text-gray-800 ">Low Stock Alert</h2>
                  </div>
                  <p className="text-sm text-gray-500 mb-4">Products that need restocking</p>
                  <div className="text-center py-8 text-gray-400 ">
                    {lowCount === 0 ? 'No low stock items' : `${lowCount} items need attention`}
                  </div>
                </div>
                <div className="rounded-lg border border-pink-100 bg-white p-6 shadow-sm ">
                  <div className="flex items-center gap-2 mb-3">
                    <Activity className="h-5 w-5 text-emerald-500" />
                    <h2 className="text-lg font-semibold text-gray-800 ">Recent Sales</h2>
                  </div>
                  <p className="text-sm text-gray-500 mb-4">Latest sales transactions</p>
                  <div className="text-center py-8 text-gray-400 ">
                    No recent sales
                  </div>
                </div>
              </section>

              <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="rounded-lg border border-pink-100 bg-white p-6 shadow-sm ">
                  <div className="flex items-center gap-2 mb-4">
                    <BarChart3 className="h-5 w-5 text-pink-600" />
                    <h2 className="text-lg font-semibold text-gray-800 ">Top Products by Quantity</h2>
                  </div>
                  <p className="text-sm text-gray-500 mb-4">Products with highest stock levels</p>
                  {topProductsByQuantity.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={topProductsByQuantity}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-pink-100 " />
                        <XAxis 
                          dataKey="name" 
                          angle={-45} 
                          textAnchor="end" 
                          height={100} 
                          className="text-xs fill-gray-600 "
                          tick={{ fontSize: 12 }}
                        />
                        <YAxis className="text-xs fill-gray-600 " />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'rgb(255, 255, 255)', 
                            border: '1px solid rgb(252, 231, 243)',
                            borderRadius: '0.5rem'
                          }}
                          labelStyle={{ color: 'rgb(31, 41, 55)' }}
                        />
                        <Bar dataKey="quantity" name="Quantity">
                          {topProductsByQuantity.map((_entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-gray-400 ">
                      No inventory data available
                    </div>
                  )}
                </div>

                <div className="rounded-lg border border-pink-100 bg-white p-6 shadow-sm ">
                  <div className="flex items-center gap-2 mb-4">
                    <TrendingUp className="h-5 w-5 text-pink-500" />
                    <h2 className="text-lg font-semibold text-gray-800 ">Top Products by Value</h2>
                  </div>
                  <p className="text-sm text-gray-500 mb-4">Most valuable inventory items</p>
                  {topProductsByValue.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={topProductsByValue}>
                        <CartesianGrid strokeDasharray="3 3" className="stroke-pink-100 " />
                        <XAxis 
                          dataKey="name" 
                          angle={-45} 
                          textAnchor="end" 
                          height={100}
                          className="text-xs fill-gray-600 "
                          tick={{ fontSize: 12 }}
                        />
                        <YAxis className="text-xs fill-gray-600 " />
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'rgb(255, 255, 255)', 
                            border: '1px solid rgb(252, 231, 243)',
                            borderRadius: '0.5rem'
                          }}
                          labelStyle={{ color: 'rgb(31, 41, 55)' }}
                          formatter={(value: number) => `$${value.toFixed(2)}`}
                        />
                        <Bar dataKey="value" name="Value ($)">
                          {topProductsByValue.map((_entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-[300px] flex items-center justify-center text-gray-400 ">
                      No inventory data available
                    </div>
                  )}
                </div>
              </section>

              <section className="bg-white rounded-lg shadow-sm p-4 border border-pink-100 ">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-800">Inventory Overview</h2>
                  <div className="flex gap-2">
                    <input
                      placeholder="Search products..."
                      className="rounded-md border border-pink-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 "
                    />
                    <select className="rounded-md border border-pink-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 ">
                      <option>All Categories</option>
                    </select>
                  </div>
                </div>
                <InventoryTable data={rows} />
              </section>
            </>
          )}
        </main>
        <Footer />
      </div>
    </div>
  )
}

