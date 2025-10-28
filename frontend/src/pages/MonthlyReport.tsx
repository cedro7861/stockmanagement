import { useState, useEffect, useCallback } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { Calendar, TrendingUp, TrendingDown, Activity, ChevronLeft, ChevronRight, FileDown } from 'lucide-react'
import Spinner from '../components/ui/Spinner'
import { useAuthStore } from '../store/auth'
import { fetchMonthlyReport, type MonthlyReport as Report } from '../lib/api'
import { downloadCSV, downloadExcel, flattenForExport } from '../lib/exportUtils'

export default function MonthlyReport() {
  const token = useAuthStore(s => s.token) || undefined
  const [report, setReport] = useState<Report | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear())
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1)

  const loadReport = useCallback(async (year: number, month: number) => {
    try {
      setLoading(true)
      setError(null)
      const data = await fetchMonthlyReport(year, month, token)
      setReport(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load report')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadReport(selectedYear, selectedMonth)
  }, [loadReport, selectedYear, selectedMonth])

  const goToPreviousMonth = () => {
    if (selectedMonth === 1) {
      setSelectedMonth(12)
      setSelectedYear(selectedYear - 1)
    } else {
      setSelectedMonth(selectedMonth - 1)
    }
  }

  const goToNextMonth = () => {
    if (selectedMonth === 12) {
      setSelectedMonth(1)
      setSelectedYear(selectedYear + 1)
    } else {
      setSelectedMonth(selectedMonth + 1)
    }
  }

  const goToCurrentMonth = () => {
    const now = new Date()
    setSelectedYear(now.getFullYear())
    setSelectedMonth(now.getMonth() + 1)
  }

  const handleExportCSV = () => {
    if (!report) return
    const exportData = flattenForExport(report.movements.map(m => ({
      date: new Date(m.movementDate).toLocaleString(),
      type: m.type,
      product: m.product.name,
      sku: m.product.sku,
      warehouse: m.warehouse.name,
      quantity: m.quantity,
      reference: m.reference || '',
      notes: m.notes || ''
    })))
    downloadCSV(exportData, `monthly-report-${selectedYear}-${selectedMonth}`)
  }

  const handleExportExcel = () => {
    if (!report) return
    const exportData = flattenForExport(report.movements.map(m => ({
      date: new Date(m.movementDate).toLocaleString(),
      type: m.type,
      product: m.product.name,
      sku: m.product.sku,
      warehouse: m.warehouse.name,
      quantity: m.quantity,
      reference: m.reference || '',
      notes: m.notes || ''
    })))
    downloadExcel(exportData, `monthly-report-${selectedYear}-${selectedMonth}`)
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">Monthly Stock Report</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">View stock movements and trends</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative inline-block text-left">
                <button 
                  disabled={!report || report.movements.length === 0}
                  onClick={handleExportCSV}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-800 dark:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <FileDown className="h-4 w-4" />
                  Export CSV
                </button>
              </div>
              <button 
                disabled={!report || report.movements.length === 0}
                onClick={handleExportExcel}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-800 dark:text-slate-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FileDown className="h-4 w-4" />
                Export Excel
              </button>
              <button 
                onClick={goToCurrentMonth}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 dark:border-slate-700 dark:hover:bg-slate-800 dark:text-slate-200"
              >
                <Calendar className="h-4 w-4" />
                Current Month
              </button>
            </div>
          </div>

          {/* Month Selector */}
          <div className="bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-800 p-4">
            <div className="flex items-center justify-between">
              <button 
                onClick={goToPreviousMonth}
                className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-5 w-5 text-slate-600 dark:text-slate-400" />
              </button>
              <div className="text-center">
                <div className="text-2xl font-bold text-slate-900 dark:text-slate-100">
                  {report?.monthName || new Date(selectedYear, selectedMonth - 1).toLocaleString('default', { month: 'long' })} {selectedYear}
                </div>
              </div>
              <button 
                onClick={goToNextMonth}
                className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-5 w-5 text-slate-600 dark:text-slate-400" />
              </button>
            </div>
          </div>

          {loading && (
            <div className="flex justify-center items-center py-16">
              <Spinner className="h-8 w-8 text-indigo-600" />
            </div>
          )}

          {error && (
            <div className="p-4 text-center text-red-600 dark:text-red-400">{error}</div>
          )}

          {!loading && !error && report && (
            <>
              {/* Summary Stats */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="rounded-lg border border-gray-200 bg-white p-6 dark:bg-slate-900 dark:border-slate-800">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="h-10 w-10 rounded-lg bg-green-100 dark:bg-green-900/30 grid place-items-center">
                      <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">Stock In</div>
                  </div>
                  <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{report.totalStockIn}</div>
                </div>

                <div className="rounded-lg border border-gray-200 bg-white p-6 dark:bg-slate-900 dark:border-slate-800">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="h-10 w-10 rounded-lg bg-red-100 dark:bg-red-900/30 grid place-items-center">
                      <TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">Stock Out</div>
                  </div>
                  <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{report.totalStockOut}</div>
                </div>

                <div className="rounded-lg border border-gray-200 bg-white p-6 dark:bg-slate-900 dark:border-slate-800">
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`h-10 w-10 rounded-lg grid place-items-center ${report.netMovement >= 0 ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-orange-100 dark:bg-orange-900/30'}`}>
                      <Activity className={`h-5 w-5 ${report.netMovement >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-orange-600 dark:text-orange-400'}`} />
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">Net Movement</div>
                  </div>
                  <div className={`text-3xl font-bold ${report.netMovement >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-orange-600 dark:text-orange-400'}`}>
                    {report.netMovement > 0 ? '+' : ''}{report.netMovement}
                  </div>
                </div>

                <div className="rounded-lg border border-gray-200 bg-white p-6 dark:bg-slate-900 dark:border-slate-800">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="h-10 w-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 grid place-items-center">
                      <Calendar className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">Transactions</div>
                  </div>
                  <div className="text-3xl font-bold text-slate-900 dark:text-slate-100">{report.totalTransactions}</div>
                </div>
              </div>

              {/* Movements Table */}
              <div className="bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-800 overflow-hidden">
                <div className="p-4 border-b border-gray-200 dark:border-slate-800">
                  <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">All Movements</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full">
                    <thead className="bg-gray-50 dark:bg-slate-800">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">Product</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">Warehouse</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">Quantity</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">Reference</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 dark:text-slate-300 uppercase">Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                      {report.movements.map((m) => (
                        <tr key={m.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                          <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                            {new Date(m.movementDate).toLocaleString()}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                              m.type === 'IN' 
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            }`}>
                              {m.type}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-slate-900 dark:text-slate-100">{m.product.name}</td>
                          <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{m.warehouse.name}</td>
                          <td className={`px-6 py-4 text-sm font-semibold ${
                            m.type === 'IN' 
                              ? 'text-green-600 dark:text-green-400'
                              : 'text-red-600 dark:text-red-400'
                          }`}>
                            {m.type === 'IN' ? '+' : '-'}{m.quantity}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{m.reference || '-'}</td>
                          <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">{m.notes || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </main>
        <Footer />
      </div>
    </div>
  )
}
