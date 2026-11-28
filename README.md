<img src="resources/icon.png" alt="Timezones icon" width="96" height="96" />

# Timezones

A desktop world clock and time-zone converter built with Electron, Vite and
TypeScript. Add the cities you care about, see their local time at a glance, and
work out what time it will be there for any time on your clock.

Everything runs offline: times come from your system clock and the built-in
`Intl` API, and city data is bundled with the app. No accounts, API keys or
network calls.

## Features

<img width="800" alt="image" src="https://github.com/user-attachments/assets/060ac73f-4441-4d76-9e25-10933fc88c6b" />

### World clock

- **Your local time** at the top: live clock with seconds, full date, and your
  time zone shown four ways (IANA name, long name, abbreviation, UTC offset).
- **GMT time** directly under it, so you always have a reference point.
- **Saved cities** list showing each city's current time, day (Today / Tomorrow /
  Yesterday), zone abbreviation and how far ahead or behind you it is.

### Add cities

- Search about 7,000 cities offline. Larger cities rank first, so `london` puts
  London, UK above London, Ontario.
- Type a city with its region or country to narrow it down (`paris france`,
  `springfield illinois`). Accents are optional (`sao paulo` finds São Paulo).
- Use the arrow keys and Enter to pick a result; Escape clears the search.
- Saved cities are kept between launches.

<img width="800" alt="image" src="https://github.com/user-attachments/assets/1514cfd8-3ec0-4173-8638-3de2d90f0e5e" />

### Converter

- Pick a **local date and time** on the left and a **saved city** on the right to
  see the time there, with the date and Today / Tomorrow / Yesterday.
- The local side starts at the current time and follows the clock (**Live**)
  until you edit it; **Now** puts it back on the current time.
- Daylight saving is calculated for the date you pick. For example, 9:00 AM
  Pacific on March 15, 2027 is 4:00 PM in London (7 hours ahead), because the US
  changes its clocks two weeks before the UK.

### Settings

- **12h / 24h** time format toggle.
- **System / Light / Dark** theme. In the desktop app this also switches the
  title bar, scrollbars and native date/time pickers.

## Download

Get the latest version from the
[Releases page](https://github.com/GregoryNavasarkian/timezone-app/releases/latest):

| Platform              | File                                    |
| --------------------- | --------------------------------------- |
| Windows               | `Timezones-<version>-windows-setup.exe` |
| macOS (Apple Silicon) | `Timezones-<version>-mac-arm64.dmg`     |
| macOS (Intel)         | `Timezones-<version>-mac-x64.dmg`       |
| Linux                 | `.AppImage` or `.deb` (x64)             |

The builds are not code-signed, so your system will warn you the first time:

- **Windows**: if SmartScreen shows "Windows protected your PC", choose
  **More info → Run anyway**.
- **macOS**: open the app once with **right-click → Open**. If macOS says the app
  is damaged, run `xattr -cr /Applications/Timezones.app` in Terminal, then open
  it again.
- **Linux (AppImage)**: make the file executable (`chmod +x Timezones-*.AppImage`)
  and run it.

## Getting started

Requires [Node.js](https://nodejs.org/) 20.19+ or 22.12+.

```bash
git clone https://github.com/GregoryNavasarkian/timezone-app.git
cd timezone-app
npm install
npm run dev
```

`npm run dev` opens the app with hot reload. Press `F12` in the app window to open
DevTools.

## Scripts

| Command               | Description                                     |
| --------------------- | ----------------------------------------------- |
| `npm run dev`         | Start the app in development with hot reload    |
| `npm start`           | Preview the production build                    |
| `npm run build`       | Typecheck and build to `out/`                   |
| `npm run typecheck`   | Typecheck the main, preload and renderer code   |
| `npm run lint`        | Lint with ESLint                                |
| `npm run format`      | Format with Prettier                            |
| `npm run icons`       | Regenerate app icons from `build/icon.svg`      |
| `npm run build:win`   | Package a Windows installer (NSIS) to `dist/`   |
| `npm run build:mac`   | Package a macOS app (DMG) to `dist/`            |
| `npm run build:linux` | Package Linux builds (AppImage, deb) to `dist/` |

Packaging uses [electron-builder](https://www.electron.build/); see
`electron-builder.yml` for the configuration. Builds are not code-signed.

## Releasing

Pushing a version tag builds Windows, macOS and Linux packages on GitHub Actions
and publishes them as a GitHub release (`.github/workflows/release.yml`):

```bash
npm version patch   # bumps package.json and creates a vX.Y.Z tag
git push --follow-tags
```

macOS packages can only be built on macOS, so use the workflow rather than
building every platform locally.

## How it works

- **Time math** uses `Intl.DateTimeFormat` with IANA time-zone names (for
  example `Europe/London`). UTC offsets and daylight saving are worked out for the
  exact moment being shown, so converted times are correct across DST changes.
- **City search** runs over the
  [`city-timezones`](https://www.npmjs.com/package/city-timezones) dataset, which
  maps cities to their IANA time zone. Results are ranked by match quality, then
  population.
- **Storage**: saved cities and settings are kept in the renderer's
  `localStorage`, which Electron stores in the app's user data folder.
- **Theme**: the renderer sets a `data-theme` attribute for its own styles and
  tells the main process (over IPC) to set `nativeTheme.themeSource` for native UI.

## Project structure

```
src/
├── main/index.ts            Electron main process: window, theme IPC
├── preload/                 Exposes a small, typed API to the renderer
└── renderer/
    ├── index.html
    ├── assets/main.css      Styles and light/dark theme tokens
    └── src/
        ├── renderer.ts      App shell: top bar, tabs, clock tick
        ├── time.ts          Time-zone math and formatting (Intl)
        ├── cities.ts        Offline city search
        ├── storage.ts       localStorage persistence
        ├── state.ts         App state and change notifications
        ├── theme.ts         Theme switcher
        ├── dom.ts           Tiny DOM helper
        └── views/
            ├── home.ts      World clock screen
            └── converter.ts Converter screen
```

The renderer is plain TypeScript with no UI framework.

## Tech stack

- [Electron](https://www.electronjs.org/)
- [electron-vite](https://electron-vite.org/) and [Vite](https://vite.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [city-timezones](https://www.npmjs.com/package/city-timezones) for city data
- ESLint and Prettier

## License

[MIT](LICENSE) © 2026 Gregory Navasarkian
