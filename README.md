# Cristian Cartog's personal site

A single-page portfolio and resume built with React 19, Material UI 9, and Vite 8. It presents a biography, work experience and education, personal projects, skills, certifications, hobbies, and languages.

The site uses smooth scrolling with a fixed bottom navigation bar, timelines for experience and projects, and an assignment stepper within each job. Resume PDFs and certificate documents are served as static assets. There is no application backend.

## Getting started

Use Node.js 22.12 or newer and npm. The installed Vite tooling also supports Node.js 20 starting at 20.19.

```sh
npm ci
npm start
```

Open <http://localhost:2000>. Vite reloads the page as source files change. `npm run dev` is an alias for `npm start`.

No environment variables are required. Development and preview ports are configured in [vite.config.mjs](vite.config.mjs); the existing `.env` entry `PORT=2000` is not read by that configuration. Vite may select another port if 2000 is occupied; check the terminal output.

## Commands

| Command | Purpose |
| --- | --- |
| `npm ci` | Install the exact dependencies from `package-lock.json`. |
| `npm start` / `npm run dev` | Start the development server. |
| `npm test` | Run the resume model, service, and history mapping tests using Node's built-in test runner. |
| `npm run build` | Build the production site into `dist/`. |
| `npm run preview` | Serve an existing production build locally on port 2000 by default. |

The test suite covers resume field mapping, validation errors, optional values, caching, immutability, and history position grouping and assignment mapping. It does not exercise the React UI. There are currently no lint or browser test scripts.

## Project layout

```text
index.html                  HTML entry point, metadata, and icon links
src/
  index.jsx                 React root and global stylesheet import
  App.jsx                   Page sections and their display order
  components/               Section components and adjacent CSS files
    history/positions.js    Maps resume experiences to timeline jobs and assignments
    history/stepper/         Per-job assignment navigation
    navigation/             Bottom navigation and scroll tracking
    screenblock/            Shared section layout and headings
  models/resume.mjs         Resume validation and application model
  services/                 Cached resume service and its tests
public/                     Photos, icons, resume PDFs, and certificates
resume.json                 Structured resume data
resume-schema.json          Resume format, expressed as JSON Schema draft-04
vite.config.mjs             React plugin and local server settings
```

## Updating site content

**Work history reads from `resume.json` through the structured resume service.** The other displayed sections still use content defined in their components.

| Content | Location |
| --- | --- |
| Name, headline, biography, and contact button | `src/components/home/Home.jsx` and `src/components/aboutme/AboutMe.jsx` |
| Social links | `src/components/topbar/socialnetworks/SocialNetworks.jsx` |
| Jobs and assignments | `resume.json` (`experiences`), mapped by `src/components/history/positions.js` |
| Education | `src/components/history/History.jsx` |
| Projects, skills, certifications, hobbies, and languages | Their respective folders in `src/components/` |
| Section order and navigation targets | `src/App.jsx` and `src/components/navigation/Navigation.jsx` |
| Page title and description | `index.html` |
| App name and icons | `public/manifest.json` and the icon files in `public/` |

Assets in `public/` are referenced from the site root: for example, `public/me.jpg` is available at `/me.jpg`. Download buttons link to `/CV-CristianCartog-simple.pdf` and `/CV-CristianCartog-full.pdf`. Certificate filenames are configured in `Certifications.jsx` and resolve under `/certificates/`.

Section styles live beside their components; shared typography and layout rules are in `src/index.css` and `src/App.css`. Navigation targets must match the section IDs. After layout changes, check scrolling and the bottom navigation at desktop and mobile widths, including the final Languages section. For history changes, also check the assignment stepper's first and last steps.

### Structured resume API

[resume.json](resume.json) contains title, contact information, about text, education, optional certifications, and experiences with achievements and skill metadata. Hobbies, languages, and personal projects are outside this format.

Components can access the data synchronously through [resumeService.mjs](src/services/resumeService.mjs). For example, from `src/App.jsx`:

```jsx
import { getResume } from './services/resumeService.mjs';

const resume = getResume();
// resume.title.name
// resume.contactInfo.linkedIn
// resume.experiences[0].projectName
```

The service imports the JSON at build time, validates it with `createResume`, and returns the same deeply frozen model on subsequent calls. It requires no network request or loading state. Production data changes require a rebuild once a component uses this service.

The history mapper groups experiences with the same company, job title, and period into one timeline position, preserving the order of positions and assignments from the JSON. Different roles or periods remain separate positions. Missing end dates indicate current positions. Project synopses become descriptions, achievements become plain-text summaries (with bold tags removed), and visible skills become technology/version labels. Education remains defined in `History.jsx`.

[resume.mjs](src/models/resume.mjs) defines the model with JSDoc types and maps hyphenated JSON keys to camelCase properties, such as `job-title` to `jobTitle` and `period.start-date` to `period.startDate`.

- Invalid known fields throw a `TypeError` with the source field path, for example `resume.experiences[1].skills[0].weight`.
- Unknown fields are ignored. Optional fields may be omitted, but explicit `null` values are invalid. Omitted certifications default to `[]`; other optional fields remain `undefined`.
- Dates remain strings, experience order is preserved, and skill weights must be between 0 and 1.
- About text retains its HTML and `{years-of-experience}` placeholder. Consuming components are responsible for formatting it.

The parser validates every experience. The schema's tuple-style `experiences.items` array only constrains the first experience in a standard draft-04 validator, so schema validation alone does not replace the parser's checks.

## Building and hosting

```sh
npm run build
npm run preview
```

Deploy the contents of `dist/` to a static web host. Vite copies `public/` assets into that output. `npm run preview` is for local inspection of the build.

The current configuration and asset URLs assume hosting at the domain root. Hosting under a subdirectory requires updating Vite's `base` and root-relative asset links. The HTML also loads the Material Icons stylesheet from Google Fonts.

## Coding agents

[AGENTS.md](AGENTS.md) holds the shared coding instructions. [CLAUDE.md](CLAUDE.md) and [GEMINI.md](GEMINI.md) import that file so instructions are maintained in one place. Project documentation belongs in this README.
