/** Tiny DOM helper. Text is always set via text nodes, never innerHTML. */

type Child = Node | string | null | undefined | false
type Attrs = Record<string, string | boolean | undefined | EventListener>

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Attrs = {},
  ...children: Child[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag)
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === false) continue
    if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), value)
    } else if (key === 'class') {
      el.className = String(value)
    } else {
      el.setAttribute(key, value === true ? '' : String(value))
    }
  }
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue
    el.append(child)
  }
  return el
}

const fold = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()

/**
 * A city's region line, e.g. "Maharashtra, India". The province is left out when it
 * just repeats the city or country name ("Tokyo, Japan", not "Tokyo, Tokyo, Japan").
 */
export function regionLabel(city: { name: string; province: string; country: string }): string {
  const province = (city.province ?? '').trim()
  const redundant =
    !province || [city.name, city.country].some((other) => fold(other) === fold(province))
  return redundant ? city.country : `${province}, ${city.country}`
}
