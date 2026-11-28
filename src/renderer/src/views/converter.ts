/** Converter screen: pick a local date/time on the left, a saved city on the right. */
import { h, regionLabel } from '../dom'
import { state } from '../state'
import {
  describeDifference,
  formatDate,
  formatTime,
  formatUtcOffset,
  fromLocalInputValues,
  localTimeZone,
  offsetMinutes,
  relativeDay,
  toLocalInputValues,
  zoneAbbreviation
} from '../time'
import type { View } from './home'

export function createConverterView(onAddCities: () => void): View {
  // While true, the local inputs track the system clock. Editing them pins the time.
  let followNow = true

  // --- Local side ---
  const dateInput = h('input', { type: 'date', class: 'field', 'aria-label': 'Local date' })
  const timeInput = h('input', { type: 'time', class: 'field', 'aria-label': 'Local time' })
  const nowButton = h('button', { class: 'button secondary', type: 'button' }, 'Now')
  const liveBadge = h('span', { class: 'live-badge' }, 'Live')
  const localZone = h('div', { class: 'pane-sub' })

  const localPane = h(
    'div',
    { class: 'pane' },
    h('div', { class: 'pane-head' }, h('div', { class: 'eyebrow' }, 'Local time'), liveBadge),
    h('div', { class: 'pane-title' }, 'Your time'),
    localZone,
    h(
      'div',
      { class: 'field-row' },
      h('label', { class: 'field-label' }, 'Time', timeInput),
      h('label', { class: 'field-label' }, 'Date', dateInput)
    ),
    nowButton
  )

  // --- City side ---
  const select = h('select', { class: 'field', 'aria-label': 'City' })
  const resultTime = h('div', { class: 'result-time' })
  const resultDate = h('div', { class: 'result-date' })
  const resultDiff = h('div', { class: 'pane-sub' })
  const result = h('div', { class: 'result' }, resultTime, resultDate, resultDiff)
  const noCities = h(
    'div',
    { class: 'empty-state compact' },
    h('div', {}, 'Add cities on the World clock tab to convert times.'),
    h('button', { class: 'button', type: 'button', onclick: onAddCities }, 'Add cities')
  )

  const cityPane = h(
    'div',
    { class: 'pane' },
    h('div', { class: 'eyebrow' }, 'City time'),
    h('label', { class: 'field-label' }, 'City', select),
    result,
    noCities
  )

  function setInputsToNow(now: Date): void {
    const values = toLocalInputValues(now)
    dateInput.value = values.date
    timeInput.value = values.time
  }

  function renderSelect(): void {
    const previous = select.value
    select.replaceChildren(
      ...state.cities.map((c) => {
        const region = regionLabel(c)
        return h('option', { value: c.id }, region ? `${c.name} — ${region}` : c.name)
      })
    )
    if (state.cities.some((c) => c.id === previous)) select.value = previous
    const hasCities = state.cities.length > 0
    select.disabled = !hasCities
    result.hidden = !hasCities
    noCities.hidden = hasCities
    update()
  }

  function update(): void {
    liveBadge.hidden = !followNow
    const instant = fromLocalInputValues(dateInput.value, timeInput.value)
    const reference = instant ?? new Date()
    localZone.textContent = [
      localTimeZone,
      zoneAbbreviation(reference, localTimeZone),
      formatUtcOffset(offsetMinutes(reference, localTimeZone))
    ].join(' · ')

    const city = state.cities.find((c) => c.id === select.value)
    if (!city) return
    if (!instant) {
      resultTime.textContent = '—'
      resultDate.textContent = 'Enter a local date and time'
      resultDiff.textContent = ''
      return
    }
    resultTime.textContent = formatTime(instant, city.timeZone, state.hour12)
    resultDate.textContent = `${relativeDay(instant, city.timeZone)} · ${formatDate(instant, city.timeZone, true)}`
    resultDiff.textContent = `${city.name}: ${zoneAbbreviation(instant, city.timeZone)} · ${describeDifference(instant, city.timeZone)}`
  }

  for (const input of [dateInput, timeInput]) {
    input.addEventListener('input', () => {
      followNow = false
      update()
    })
  }
  nowButton.addEventListener('click', () => {
    followNow = true
    setInputsToNow(new Date())
    update()
  })
  select.addEventListener('change', update)

  setInputsToNow(new Date())
  state.subscribe(renderSelect)
  renderSelect()

  return {
    el: h(
      'section',
      { class: 'view converter' },
      localPane,
      h('div', { class: 'converter-arrow', 'aria-hidden': 'true' }, '→'),
      cityPane
    ),
    tick(now) {
      if (!followNow) return
      const values = toLocalInputValues(now)
      if (values.time !== timeInput.value || values.date !== dateInput.value) {
        setInputsToNow(now)
        update()
      }
    }
  }
}
