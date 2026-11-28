/** Theme switching: System / Light / Dark. */
import { h } from './dom'
import { state } from './state'
import { THEMES, type Theme } from './storage'

const LABELS: Record<Theme, string> = {
  system: 'Match system theme',
  light: 'Light theme',
  dark: 'Dark theme'
}

// 24×24 stroke icons.
const ICONS: Record<Theme, string[]> = {
  system: ['M3 5h18v11H3z', 'M8 20h8', 'M12 16v4'],
  light: [
    'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z',
    'M12 2v2',
    'M12 20v2',
    'M4.9 4.9l1.4 1.4',
    'M17.7 17.7l1.4 1.4',
    'M2 12h2',
    'M20 12h2',
    'M4.9 19.1l1.4-1.4',
    'M17.7 6.3l1.4-1.4'
  ],
  dark: ['M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z']
}

function icon(paths: string[]): SVGSVGElement {
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('viewBox', '0 0 24 24')
  svg.setAttribute('fill', 'none')
  svg.setAttribute('stroke', 'currentColor')
  svg.setAttribute('stroke-width', '2')
  svg.setAttribute('stroke-linecap', 'round')
  svg.setAttribute('stroke-linejoin', 'round')
  svg.setAttribute('aria-hidden', 'true')
  for (const d of paths) {
    const path = document.createElementNS(ns, 'path')
    path.setAttribute('d', d)
    svg.append(path)
  }
  return svg
}

/** Apply the saved theme to the page and to Electron's native UI. */
export function applyTheme(theme: Theme): void {
  if (theme === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = theme
  window.api?.setTheme(theme)
}

export function createThemeSwitcher(): HTMLElement {
  const buttons = THEMES.map((theme) => {
    const button = h(
      'button',
      {
        class: 'segment',
        type: 'button',
        title: LABELS[theme],
        'aria-label': LABELS[theme],
        onclick: () => state.setTheme(theme)
      },
      icon(ICONS[theme])
    )
    return { theme, button }
  })

  const render = (): void => {
    for (const { theme, button } of buttons) {
      const active = theme === state.theme
      button.classList.toggle('active', active)
      button.setAttribute('aria-pressed', String(active))
    }
  }
  state.subscribe(render)
  render()

  return h(
    'div',
    { class: 'segmented', role: 'group', 'aria-label': 'Theme' },
    ...buttons.map((b) => b.button)
  )
}
