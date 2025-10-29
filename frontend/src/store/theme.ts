import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// Only light mode is supported
export type ThemeMode = 'light'

interface ThemeState {
  mode: ThemeMode
}

export const useThemeStore = create<ThemeState>()(
  persist(
    () => ({
      mode: 'light', // Only light mode is available
    }),
    { name: 'theme-store' }
  )
)

export function initTheme() {
  // Always ensure dark class is removed
  document.documentElement.classList.remove('dark')
}
