import { Bell, Search, UserRound, LogOut, Settings, Moon, Sun } from 'lucide-react'
import { useAuthStore } from '../../store/auth'
import { useNavigate } from 'react-router-dom'
import { useEffect, useRef, useState } from 'react'
import { useThemeStore } from '../../store/theme'

export default function Header() {
  const logout = useAuthStore(s => s.logout)
  const navigate = useNavigate()
  const onLogout = () => { logout(); navigate('/login', { replace: true }) }

  const mode = useThemeStore(s => s.mode)
  const toggleTheme = useThemeStore(s => s.toggle)
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement | null>(null)
  useEffect(() => {
    const onDoc = (e: MouseEvent) => { if (open && menuRef.current && !menuRef.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-4 dark:bg-slate-900 dark:border-slate-800">
      <div className="flex items-center gap-2 max-w-md w-full">
        <Search className="h-4 w-4 text-slate-500 dark:text-slate-400" />
        <input
          className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200"
          placeholder="Search products, SKU..."
        />
      </div>
      <div className="flex items-center gap-3">
        <button className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800" aria-label="Notifications">
          <Bell className="h-5 w-5 text-slate-600 dark:text-slate-300" />
        </button>
        <div className="relative" ref={menuRef}>
          <button onClick={() => setOpen(v => !v)} className="h-9 w-9 rounded-full bg-slate-200 grid place-items-center dark:bg-slate-700">
            <UserRound className="h-5 w-5 text-slate-700 dark:text-slate-200" />
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-56 rounded-md border border-gray-200 bg-white shadow-lg p-2 z-20 dark:bg-slate-800 dark:border-slate-700">
              <button className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-50 text-slate-700 dark:text-slate-200 dark:hover:bg-slate-700">
                <Settings className="h-4 w-4" />
                Settings
              </button>
              <button onClick={toggleTheme} className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-gray-50 text-slate-700 dark:text-slate-200 dark:hover:bg-slate-700">
                {mode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {mode === 'dark' ? 'Light mode' : 'Dark mode'}
              </button>
              <div className="my-1 border-t border-gray-200 dark:border-slate-700" />
              <button onClick={onLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded hover:bg-red-50 text-red-600 dark:hover:bg-red-900/20">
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
