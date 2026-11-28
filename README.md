# Timezone App

A desktop timezone app built with Electron, Vite and TypeScript.

## Features

- **World clock** – your local time, date and time zone (IANA name, zone name,
  abbreviation, UTC offset) at the top, with a list of saved cities below showing
  each city's live local time, day and difference from you.
- **Add cities** – search ~7,000 cities offline (e.g. `London`, `Paris France`,
  `sao paulo`); use arrow keys and Enter to pick one. Cities are saved between runs.
- **Converter** – pick a local date and time on the left and a saved city on the
  right to see what time it will be there. The local side follows the clock
  ("Live") until you edit it; **Now** resets it.
- **12h / 24h** toggle in the top bar.

Times come from the system clock and the built-in `Intl` API, so there are no
network calls or API keys, and daylight-saving rules are handled per date. City data
comes from [`city-timezones`](https://www.npmjs.com/package/city-timezones).

## Project structure

- `src/main` – Electron main process
- `src/preload` – preload script exposing APIs to the renderer
- `src/renderer` – UI
  - `src/time.ts` – time-zone math and formatting (Intl based)
  - `src/cities.ts` – offline city search
  - `src/storage.ts`, `src/state.ts` – saved cities and settings
  - `src/views/home.ts` – world clock screen
  - `src/views/converter.ts` – time converter screen

## Development

```bash
npm install
npm run dev
```

## Scripts

| Command               | Description                   |
| --------------------- | ----------------------------- |
| `npm run dev`         | Start the app with hot reload |
| `npm run build`       | Typecheck and build to `out/` |
| `npm run lint`        | Lint with ESLint              |
| `npm run format`      | Format with Prettier          |
| `npm run build:win`   | Package a Windows installer   |
| `npm run build:mac`   | Package a macOS app           |
| `npm run build:linux` | Package Linux builds          |
