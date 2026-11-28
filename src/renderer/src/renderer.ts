import { h } from './dom'
import { state } from './state'
import { applyTheme, createThemeSwitcher } from './theme'
import { createConverterView } from './views/converter'
import { createHomeView, type View } from './views/home'

type Tab = 'home' | 'converter'

// Apply the saved theme as soon as the script runs, before the UI is built.
let appliedTheme = state.theme
applyTheme(appliedTheme)
state.subscribe(() => {
  if (state.theme !== appliedTheme) applyTheme((appliedTheme = state.theme))
})

function init(): void {
  const root = document.getElementById('app')
  if (!root) return

  const views: Record<Tab, View> = {
    home: createHomeView(),
    converter: createConverterView(() => show('home'))
  }

  const tabButtons: Record<Tab, HTMLButtonElement> = {
    home: h('button', { class: 'tab', type: 'button', onclick: () => show('home') }, 'World clock'),
    converter: h(
      'button',
      { class: 'tab', type: 'button', onclick: () => show('converter') },
      'Converter'
    )
  }

  const formatToggle = h('button', {
    class: 'button secondary small',
    type: 'button',
    title: 'Switch between 12-hour and 24-hour time',
    onclick: () => state.setHour12(!state.hour12)
  })
  const renderToggle = (): void => {
    formatToggle.textContent = state.hour12 ? '12h' : '24h'
  }
  state.subscribe(renderToggle)
  renderToggle()

  const nav = h(
    'nav',
    { class: 'top-bar' },
    h('div', { class: 'brand' }, 'Timezones'),
    h('div', { class: 'tabs', role: 'tablist' }, tabButtons.home, tabButtons.converter),
    h('div', { class: 'top-bar-actions' }, formatToggle, createThemeSwitcher())
  )

  const content = h('div', { class: 'content' })
  root.replaceChildren(nav, content)

  let current: Tab = 'home'
  function show(tab: Tab): void {
    current = tab
    content.replaceChildren(views[tab].el)
    for (const [key, button] of Object.entries(tabButtons)) {
      const selected = key === tab
      button.classList.toggle('active', selected)
      button.setAttribute('aria-selected', String(selected))
    }
    views[tab].tick(new Date())
  }
  show('home')

  // Align ticks to the start of each second so the seconds display doesn't drift.
  const tick = (): void => {
    views[current].tick(new Date())
    setTimeout(tick, 1000 - (Date.now() % 1000))
  }
  tick()
}

window.addEventListener('DOMContentLoaded', init)
