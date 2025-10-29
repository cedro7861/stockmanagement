import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Inventory from './pages/InventoryDynamic'
import Products from './pages/ProductsDynamic'
import Categories from './pages/CategoriesDynamic'
import Suppliers from './pages/SuppliersDynamic'
import Customers from './pages/CustomersDynamic'
import Warehouses from './pages/Warehouses'
import StockIn from './pages/StockIn'
import StockOut from './pages/StockOut'
import Transfers from './pages/Transfers'
import StockAdjustments from './pages/StockAdjustments'
import MonthlyReport from './pages/MonthlyReport'
import Reports from './pages/Reports'
import AuditLogs from './pages/AuditLogs'
import ComingSoon from './pages/ComingSoon'
import ProtectedRoute from './components/auth/ProtectedRoute'
import Register from './pages/Register'
import { useAuthStore } from './store/auth'

function App() {
  const isAuthenticated = useAuthStore(s => s.isAuthenticated)
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/products" element={<Products />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="/warehouses" element={<Warehouses />} />
          <Route path="/stock-in" element={<StockIn />} />
          <Route path="/stock-out" element={<StockOut />} />
          <Route path="/transfers" element={<Transfers />} />
          <Route path="/adjustments" element={<StockAdjustments />} />
          <Route path="/monthly-report" element={<MonthlyReport />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/audit-logs" element={<AuditLogs />} />
          <Route path="/purchase-orders" element={<ComingSoon title="Purchase Orders" description="Manage purchase orders from suppliers" />} />
          <Route path="/sales-orders" element={<ComingSoon title="Sales Orders" description="Track customer sales orders" />} />
        </Route>
        <Route path="/" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
        <Route path="*" element={<Navigate to={isAuthenticated ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
