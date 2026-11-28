/** Main screen: local clock and time-zone info, city search, and the saved-city list. */
import { searchCities, type CityResult } from '../cities'
import { h, regionLabel } from '../dom'
import { state } from '../state'
import {
  describeDifference,
  formatDate,
  formatTime,
  formatUtcOffset,
  localTimeZone,
  offsetMinutes,
  relativeDay,
  zoneAbbreviation,
  zoneLongName
} from '../time'

export interface View {
  el: HTMLElement
  tick(now: Date): void
}

export function createHomeView(): View {
  // --- Local clock header ---
  const clockTime = h('div', { class: 'clock-time' })
  const clockDate = h('div', { class: 'clock-date' })
  const zoneLine = h('div', { class: 'zone-line' })
  const gmtTime = h('span', { class: 'gmt-time' })
  const gmtDate = h('span', { class: 'gmt-date' })
  const gmtLine = h(
    'div',
    { class: 'gmt-line' },
    h('span', { class: 'gmt-label' }, 'GMT'),
    gmtTime,
    gmtDate
  )

  const header = h(
    'header',
    { class: 'local-clock' },
    h('div', { class: 'eyebrow' }, 'Your local time'),
    clockTime,
    clockDate,
    gmtLine,
    zoneLine
  )

  // --- Add city search ---
  const input = h('input', {
    type: 'search',
    class: 'search-input',
    placeholder: 'Add a city, e.g. London or Paris France',
    'aria-label': 'Search for a city to add',
    autocomplete: 'off',
    spellcheck: 'false'
  })
  const suggestions = h('ul', { class: 'suggestions', role: 'listbox', hidden: true })
  const message = h('div', { class: 'search-message', role: 'status' })
  const search = h('div', { class: 'add-city' }, input, suggestions, message)

  let results: CityResult[] = []
  let active = -1

  function renderSuggestions(): void {
    suggestions.replaceChildren(
      ...results.map((city, i) => {
        const added = state.cities.some((c) => c.id === city.id)
        const item = h(
          'li',
          {
            class: `suggestion${i === active ? ' active' : ''}${added ? ' added' : ''}`,
            role: 'option',
            'aria-selected': String(i === active)
          },
          h('span', { class: 'suggestion-name' }, city.name),
          h('span', { class: 'suggestion-region' }, regionLabel(city)),
          h(
            'span',
            { class: 'suggestion-time' },
            added ? 'Added' : formatTime(new Date(), city.timeZone, state.hour12)
          )
        )
        // mousedown fires before the input loses focus, so the list is still there.
        item.addEventListener('mousedown', (e) => {
          e.preventDefault()
          choose(city)
        })
        return item
      })
    )
    suggestions.hidden = results.length === 0
  }

  function updateResults(): void {
    results = searchCities(input.value)
    active = results.length ? 0 : -1
    message.textContent = input.value.trim() && !results.length ? 'No matching cities' : ''
    renderSuggestions()
  }

  function closeSuggestions(): void {
    results = []
    active = -1
    renderSuggestions()
  }

  function choose(city: CityResult): void {
    const added = state.addCity(city)
    message.textContent = added ? '' : `${city.name} is already in your list`
    input.value = ''
    closeSuggestions()
    input.focus()
  }

  input.addEventListener('input', updateResults)
  input.addEventListener('blur', closeSuggestions)
  input.addEventListener('focus', () => input.value && updateResults())
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' && results.length) {
      active = (active + 1) % results.length
      renderSuggestions()
      e.preventDefault()
    } else if (e.key === 'ArrowUp' && results.length) {
      active = (active - 1 + results.length) % results.length
      renderSuggestions()
      e.preventDefault()
    } else if (e.key === 'Enter' && active >= 0) {
      choose(results[active])
      e.preventDefault()
    } else if (e.key === 'Escape') {
      input.value = ''
      message.textContent = ''
      closeSuggestions()
    }
  })

  // --- City list ---
  const list = h('ul', { class: 'city-list' })
  const empty = h(
    'div',
    { class: 'empty-state' },
    h('div', { class: 'empty-title' }, 'No cities yet'),
    h('div', {}, 'Search above to add cities and see their local time.')
  )
  const rows = new Map<string, { time: HTMLElement; meta: HTMLElement }>()

  function renderList(): void {
    rows.clear()
    list.replaceChildren(
      ...state.cities.map((city) => {
        const time = h('div', { class: 'city-time' })
        const meta = h('div', { class: 'city-meta' })
        rows.set(city.id, { time, meta })
        return h(
          'li',
          { class: 'city-card' },
          h(
            'div',
            { class: 'city-info' },
            h('div', { class: 'city-name' }, city.name),
            h('div', { class: 'city-region' }, regionLabel(city))
          ),
          h('div', { class: 'city-clock' }, time, meta),
          h(
            'button',
            {
              class: 'icon-button remove',
              title: `Remove ${city.name}`,
              'aria-label': `Remove ${city.name}`,
              onclick: () => state.removeCity(city.id)
            },
            '×'
          )
        )
      })
    )
    empty.hidden = state.cities.length > 0
    tick(new Date())
  }

  function tick(now: Date): void {
    clockTime.textContent = formatTime(now, localTimeZone, state.hour12, true)
    clockDate.textContent = formatDate(now, localTimeZone, true)
    gmtTime.textContent = formatTime(now, 'UTC', state.hour12, true)
    gmtDate.textContent = formatDate(now, 'UTC')
    zoneLine.replaceChildren(
      ...[
        localTimeZone,
        zoneLongName(now, localTimeZone),
        zoneAbbreviation(now, localTimeZone),
        formatUtcOffset(offsetMinutes(now, localTimeZone))
      ]
        // Skip duplicates, e.g. when the abbreviation is just the offset.
        .filter((v, i, all) => all.indexOf(v) === i)
        .map((v) => h('span', { class: 'chip' }, v))
    )

    for (const city of state.cities) {
      const row = rows.get(city.id)
      if (!row) continue
      row.time.textContent = formatTime(now, city.timeZone, state.hour12)
      row.meta.textContent = [
        `${relativeDay(now, city.timeZone)}, ${formatDate(now, city.timeZone)}`,
        zoneAbbreviation(now, city.timeZone),
        describeDifference(now, city.timeZone)
      ].join(' · ')
    }
  }

  state.subscribe(renderList)
  renderList()

  return {
    el: h('section', { class: 'view home' }, header, search, empty, list),
    tick
  }
}
