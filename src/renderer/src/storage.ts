/** Persists saved cities and settings in localStorage (kept in the app's user data folder). */
import { isValidTimeZone } from './time'

export interface SavedCity {
  id: string
  name: string
  province: string
  country: string
  timeZone: string
}

export type Theme = 'system' | 'light' | 'dark'

export const THEMES: readonly Theme[] = ['system', 'light', 'dark']

export interface Settings {
  hour12: boolean
  theme: Theme
}

const CITIES_KEY = 'timezone-app.cities'
const SETTINGS_KEY = 'timezone-app.settings'

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error(`Could not save ${key}`, error)
  }
}

function isSavedCity(value: unknown): value is SavedCity {
  const c = value as Partial<SavedCity> | null
  return (
    typeof c?.id === 'string' &&
    typeof c.name === 'string' &&
    typeof c.timeZone === 'string' &&
    isValidTimeZone(c.timeZone)
  )
}

export function loadCities(): SavedCity[] {
  const cities = read<unknown>(CITIES_KEY, [])
  if (!Array.isArray(cities)) return []
  return cities.filter(isSavedCity).map((c) => ({
    ...c,
    province: typeof c.province === 'string' ? c.province : '',
    country: typeof c.country === 'string' ? c.country : ''
  }))
}

export function saveCities(cities: SavedCity[]): void {
  write(CITIES_KEY, cities)
}

export function loadSettings(): Settings {
  const systemHour12 =
    new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12 ?? true
  const saved = read<Partial<Settings>>(SETTINGS_KEY, {})
  return {
    hour12: typeof saved.hour12 === 'boolean' ? saved.hour12 : systemHour12,
    theme: THEMES.includes(saved.theme as Theme) ? (saved.theme as Theme) : 'system'
  }
}

export function saveSettings(settings: Settings): void {
  write(SETTINGS_KEY, settings)
}
