import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export type ThemeMode = 'light' | 'dark'

interface ThemeState {
  mode: ThemeMode
  toggle: () => void
  setMode: (m: ThemeMode) => void
}

function applyTheme(mode: ThemeMode) {
  const root = document.documentElement
  if (mode === 'dark') root.classList.add('dark')
  else root.classList.remove('dark')
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      mode: 'light',
      toggle: () => {
        const next = get().mode === 'dark' ? 'light' : 'dark'
        applyTheme(next)
        set({ mode: next })
      },
      setMode: (m: ThemeMode) => {
        applyTheme(m)
        set({ mode: m })
      },
    }),
    { name: 'theme-store' }
  )
)

export function initTheme() {
  // apply stored theme on app start
  const mode = useThemeStore.getState().mode
  applyTheme(mode)
}
