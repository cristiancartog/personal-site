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

## Resume data

The project-root `resume.json` is the content source, with its format described by
`resume-schema.json`. The data layer is ready for components to consume; the current
components still use their existing content.

`src/models/resume.mjs` defines JSDoc types for the resume, title, contact information,
links, periods, experiences, and skills. `createResume(parsedJson)` validates known
fields and creates a model with camelCase names, such as `contactInfo.linkedIn`,
`experience.jobTitle`, `experience.projectName`, and `experience.period.startDate`.
Invalid data throws a `TypeError` identifying the source field, for example
`resume.experiences[1].skills[0].weight`.

Components can read the file through `src/services/resumeService.mjs`:

```jsx
import { getResume } from './services/resumeService.mjs';

const resume = getResume();
// resume.title.name
// resume.abouts
// resume.experiences[0].projectName
```

The service bundles the root JSON through Vite and returns a cached, deeply frozen
model synchronously, with no network request or loading state. Rebuild production
after editing the JSON. Optional certifications default to an empty array; other
optional fields remain `undefined`. Dates remain strings and experience order is
preserved. About text retains its HTML and `{years-of-experience}` placeholder;
formatting that text belongs to the consuming component.

The parser enforces object shapes and validates **every** experience. The supplied
schema uses a tuple-style `experiences.items` array, which by itself only validates
the first experience in a standard draft-04 validator. The parser is specific to
this resume format; changes to the schema should also be reflected in the model.
Hobbies, languages, and personal projects are not part of this schema.

Run the data layer tests with `npm test`.
