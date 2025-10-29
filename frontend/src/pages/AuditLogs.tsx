import { useState, useEffect } from 'react'
import Sidebar from '../components/layout/Sidebar'
import Header from '../components/layout/Header'
import Footer from '../components/layout/Footer'
import { FileDown, Shield } from 'lucide-react'
import Spinner from '../components/ui/Spinner'
import { useAuthStore } from '../store/auth'
import { apiFetch } from '../lib/api'
import { downloadCSV, downloadExcel, flattenForExport } from '../lib/exportUtils'

interface AuditLog {
  id: number
  action: string
  entityType: string
  entityId: number
  userId?: number
  username?: string
  timestamp: string
  details?: string
}

export default function AuditLogs() {
  const token = useAuthStore(s => s.token) || undefined
  const [logs, setLogs] = useState<AuditLog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadLogs()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const loadLogs = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await apiFetch<AuditLog[]>('/api/audit-logs', { token })
      setLogs(data)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load audit logs')
    } finally {
      setLoading(false)
    }
  }

  const handleExportCSV = () => {
    const exportData = flattenForExport(logs.map(log => ({
      id: log.id,
      timestamp: new Date(log.timestamp).toLocaleString(),
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      userId: log.userId || '',
      username: log.username || '',
      details: log.details || ''
    })))
    downloadCSV(exportData, 'audit-logs')
  }

  const handleExportExcel = () => {
    const exportData = flattenForExport(logs.map(log => ({
      id: log.id,
      timestamp: new Date(log.timestamp).toLocaleString(),
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      userId: log.userId || '',
      username: log.username || '',
      details: log.details || ''
    })))
    downloadExcel(exportData, 'audit-logs')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 ">Audit Logs</h1>
              <p className="text-sm text-slate-500 mt-1">System activity and change tracking</p>
            </div>
            <div className="flex items-center gap-2">
              <button 
                disabled={logs.length === 0}
                onClick={handleExportCSV}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FileDown className="h-4 w-4" />
                Export CSV
              </button>
              <button 
                disabled={logs.length === 0}
                onClick={handleExportExcel}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <FileDown className="h-4 w-4" />
                Export Excel
              </button>
            </div>
          </div>

          {loading && (
            <div className="flex justify-center items-center py-16">
              <Spinner className="h-8 w-8 text-indigo-600" />
            </div>
          )}

          {error && (
            <div className="p-4 rounded-md bg-red-50 border border-red-200 text-red-700 ">
              {error}
            </div>
          )}

          {!loading && !error && (
            <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                {logs.length === 0 ? (
                  <div className="p-8 text-center">
                    <Shield className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 ">No audit logs found</p>
                  </div>
                ) : (
                  <table className="min-w-full">
                    <thead className="bg-gray-50 ">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Timestamp</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Action</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Entity Type</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Entity ID</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">User</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase">Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 ">
                      {logs.map((log) => (
                        <tr key={log.id} className="hover:bg-gray-50 ">
                          <td className="px-6 py-4 text-sm text-slate-600 ">{log.id}</td>
                          <td className="px-6 py-4 text-sm text-slate-600 ">
                            {new Date(log.timestamp).toLocaleString()}
                          </td>
                          <td className="px-6 py-4">
                            <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-700 ">
                              {log.action}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-sm font-medium text-slate-900 ">{log.entityType}</td>
                          <td className="px-6 py-4 text-sm text-slate-600 ">{log.entityId}</td>
                          <td className="px-6 py-4 text-sm text-slate-600 ">
                            {log.username || log.userId || '-'}
                          </td>
                          <td className="px-6 py-4 text-sm text-slate-600 ">
                            {log.details || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </main>
        <Footer />
      </div>
    </div>
  )
}

