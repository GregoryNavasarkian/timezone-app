/** Offline city search backed by the city-timezones dataset (~7k cities). */
import { cityMapping } from 'city-timezones'
import { isValidTimeZone } from './time'

export interface CityResult {
  id: string
  name: string
  province: string
  country: string
  timeZone: string
}

interface IndexedCity extends CityResult {
  population: number
  searchName: string
  searchFull: string
}

let index: IndexedCity[] | null = null

function normalize(text: string): string {
  // Strip accents so "sao paulo" matches "São Paulo".
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
}

function buildIndex(): IndexedCity[] {
  const zoneOk = new Map<string, boolean>()
  const seen = new Set<string>()
  const result: IndexedCity[] = []

  for (const c of cityMapping) {
    if (!c.timezone) continue
    if (!zoneOk.has(c.timezone)) zoneOk.set(c.timezone, isValidTimeZone(c.timezone))
    if (!zoneOk.get(c.timezone)) continue

    const id = `${c.city}|${c.province ?? ''}|${c.iso2}`.toLowerCase()
    if (seen.has(id)) continue
    seen.add(id)

    const name = c.city_ascii || c.city
    result.push({
      id,
      name: c.city,
      province: c.province ?? '',
      country: c.country,
      timeZone: c.timezone,
      population: c.pop ?? 0,
      searchName: normalize(name),
      searchFull: normalize([name, c.province, c.country, c.iso2, c.iso3].join(' '))
    })
  }
  return result
}

/**
 * Rank cities for a query. Exact and prefix matches on the city name come first,
 * then matches across city/province/country ("paris france", "london, uk");
 * ties go to the larger city.
 */
export function searchCities(query: string, limit = 8): CityResult[] {
  const q = normalize(query).replace(/,/g, ' ').replace(/\s+/g, ' ')
  if (!q) return []
  index ??= buildIndex()

  const terms = q.split(' ')
  const scored: { city: IndexedCity; score: number }[] = []

  for (const city of index) {
    let score: number
    if (city.searchName === q) score = 0
    else if (city.searchName.startsWith(q)) score = 1
    else if (terms.every((t) => city.searchFull.includes(t))) {
      score = city.searchName.startsWith(terms[0]) ? 2 : 3
    } else continue
    scored.push({ city, score })
  }

  scored.sort((a, b) => a.score - b.score || b.city.population - a.city.population)
  return scored.slice(0, limit).map(({ city }) => ({
    id: city.id,
    name: city.name,
    province: city.province,
    country: city.country,
    timeZone: city.timeZone
  }))
}
