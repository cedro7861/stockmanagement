import { Bell, Search, UserRound, LogOut, Settings } from 'lucide-react'
import { useAuthStore } from '../../store/auth'
import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'

export default function Header() {
  const logout = useAuthStore(s => s.logout)
  const navigate = useNavigate()
  const onLogout = () => { logout(); navigate('/login', { replace: true }) }

  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (open && menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  return (
    <header className="h-16 bg-white border-b border-pink-100 flex items-center justify-between px-4">
      <div className="flex items-center gap-2 max-w-md w-full">
        <Search className="h-4 w-4 text-gray-500" />
        <input
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-pink-500"
          placeholder="Search products, SKU..."
        />
      </div>
      <div className="flex items-center gap-3">
        <button className="p-2 rounded-full hover:bg-pink-50" aria-label="Notifications">
          <Bell className="h-5 w-5 text-pink-600" />
        </button>
        <div className="relative" ref={menuRef}>
          <button onClick={() => setOpen(v => !v)} className="h-9 w-9 rounded-full bg-pink-100 grid place-items-center">
            <UserRound className="h-5 w-5 text-pink-600" />
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-56 rounded-md border border-pink-100 bg-white shadow-lg p-2 z-20">
              <button className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-pink-50 text-gray-700">
                <Settings className="h-4 w-4 text-pink-500" />
                Settings
              </button>
              <div className="my-1 border-t border-pink-100" />
              <button onClick={onLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-red-50 text-red-600">
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
