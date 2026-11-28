# Timezone App

A desktop timezone app built with Electron, Vite and TypeScript.

## Project structure

- `src/main` – Electron main process
- `src/preload` – preload script exposing APIs to the renderer
- `src/renderer` – UI (HTML, CSS, TypeScript)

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
