# Personal site

Cristian Cartog's personal website, built with React, Material UI, and Vite.

## Requirements

- Node.js 20.19 or newer (Node.js 22.12+ is also supported)
- npm 10 or newer

## Development

Install dependencies and start the development server:

```bash
npm ci
npm start
```

The site is served at <http://localhost:2000> and reloads when source files change.

## Production build

```bash
npm run build
```

The optimized static site is written to `dist/`. To inspect that build locally:

```bash
npm run preview
```

## Main dependencies

- React 19
- Material UI 9
- `react-vertical-timeline-component` 4
- Vite 8

Certificate images use the browser's native `loading="lazy"` behavior, avoiding an extra React-specific lazy-load dependency.
