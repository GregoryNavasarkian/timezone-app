/** App state with change notifications, persisted through storage.ts. */
import type { CityResult } from './cities'
import {
  loadCities,
  loadSettings,
  saveCities,
  saveSettings,
  type SavedCity,
  type Theme
} from './storage'

type Listener = () => void

let cities: SavedCity[] = loadCities()
let settings = loadSettings()
const listeners = new Set<Listener>()

function emit(): void {
  listeners.forEach((fn) => fn())
}

export const state = {
  get cities(): readonly SavedCity[] {
    return cities
  },

  get hour12(): boolean {
    return settings.hour12
  },

  get theme(): Theme {
    return settings.theme
  },

  /** Adds a city. Returns false if it is already in the list. */
  addCity(city: CityResult): boolean {
    if (cities.some((c) => c.id === city.id)) return false
    cities = [
      ...cities,
      {
        id: city.id,
        name: city.name,
        province: city.province,
        country: city.country,
        timeZone: city.timeZone
      }
    ]
    saveCities(cities)
    emit()
    return true
  },

  removeCity(id: string): void {
    cities = cities.filter((c) => c.id !== id)
    saveCities(cities)
    emit()
  },

  setHour12(hour12: boolean): void {
    settings = { ...settings, hour12 }
    saveSettings(settings)
    emit()
  },

  setTheme(theme: Theme): void {
    settings = { ...settings, theme }
    saveSettings(settings)
    emit()
  },

  subscribe(fn: Listener): () => void {
    listeners.add(fn)
    return () => listeners.delete(fn)
  }
}
