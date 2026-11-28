import { ElectronAPI } from '@electron-toolkit/preload'

declare global {
  interface Window {
    electron: ElectronAPI
    /** Undefined when the renderer runs outside Electron (e.g. in a plain browser). */
    api?: {
      setTheme(theme: 'system' | 'light' | 'dark'): void
    }
  }
}
