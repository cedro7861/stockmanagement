import { Home, Boxes, Users, ClipboardList, Package, Activity, FileText, Warehouse, TrendingUp, TrendingDown, BarChart3 } from 'lucide-react'
import { NavLink } from 'react-router-dom'

const main = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/inventory', label: 'Inventory', icon: Boxes },
  { to: '/products', label: 'Products', icon: Package },
  { to: '/categories', label: 'Categories', icon: ClipboardList },
  { to: '/warehouses', label: 'Warehouses', icon: Warehouse },
  { to: '/suppliers', label: 'Suppliers', icon: Users },
  
]

const operations = [
  { to: '/stock-in', label: 'Stock In', icon: TrendingUp },
  { to: '/stock-out', label: 'Stock Out', icon: TrendingDown },
  { to: '/transfers', label: 'Transfers', icon: Activity },
  { to: '/adjustments', label: 'Stock Adjustments', icon: Activity },
]

const reports = [
  { to: '/monthly-report', label: 'Monthly Report', icon: BarChart3 },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/audit-logs', label: 'Audit Logs', icon: Activity },
]

export default function Sidebar() {
  return (
    <aside className="w-64 bg-white border-r border-gray-200 min-h-screen hidden md:flex md:flex-col ">
      <div className="h-16 flex items-center px-4 border-b ">
        <div className="h-10 w-10 rounded-lg bg-pink-500 text-white grid place-items-center font-bold">SM</div>
        <span className="ml-3 font-semibold text-slate-800 ">Stock Management</span>
      </div>
      <nav className="p-2 space-y-1">
        {main.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium
              hover:bg-pink-50 hover:text-pink-600 
              ${isActive ? 'bg-pink-100 text-pink-600 ' : 'text-slate-700 '}
            `}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
        <div className="px-3 pt-3 text-[10px] uppercase tracking-wider text-slate-500 ">Operations</div>
        {operations.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium
              hover:bg-pink-50 hover:text-pink-600 
              ${isActive ? 'bg-pink-100 text-pink-600 ' : 'text-slate-700 '}
            `}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
        <div className="px-3 pt-3 text-[10px] uppercase tracking-wider text-slate-500 ">Reports</div>
        {reports.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => `
              flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium
              hover:bg-pink-50 hover:text-pink-600 
              ${isActive ? 'bg-pink-100 text-pink-600 ' : 'text-slate-700 '}
            `}
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}

