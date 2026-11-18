# Coding instructions

## Before editing

- Read `README.md` for setup, commands, content locations, and the current resume integration status. Keep project explanations there.
- Inspect the working tree and the affected code before making changes. Preserve existing user changes and keep the diff focused on the request.

## Making changes

- Match the conventions of the file being edited. Keep React code in `.jsx`, data modules in their existing `.js` or `.mjs` form, and styles beside the component. Avoid unrelated formatting or converting existing class components as part of another task.
- Reuse existing section layouts and Material UI components where appropriate. Scope CSS changes carefully because stylesheets are global.
- Keep section IDs and navigation targets consistent. When changing layout or scrolling, verify scroll tracking, the final section, and overlap with the fixed bottom navigation at mobile and desktop widths.
- For assignment navigation changes, verify Back/Next boundaries and that the displayed assignment matches the active step.
- Trace the content actually consumed by the affected component before editing it. Preserve personal details, career claims, document filenames, and Unicode text unless the task calls for changing them.
- When changing the resume format, update the schema, model parser, JSDoc types, affected consumers, and tests together. Preserve documented validation, ordering, caching, and immutability behavior unless intentionally changing the contract.
- Use npm and preserve the lockfile. Change dependencies only when needed for the task; keep `package.json` and `package-lock.json` consistent.
- Edit source files, not generated files in `dist/`, `build/`, or `node_modules/`.

## Verification and handoff

- Use the validation commands documented in `README.md`. Run `npm test` for resume data, model, or service changes; run `npm run build` for application, dependency, or build configuration changes.
- Add or adjust focused tests for changed data behavior. UI changes also need browser checks of the affected interactions and responsive layout; the current automated suite does not cover them.
- For documentation-only changes, verify statements, commands, links, and paths against the repository. Do not add tests solely for prose edits.
- Review the final diff for unintended changes. Report what changed, which checks ran, and any checks that could not run. Do not claim browser validation based only on a successful build.
- Maintain shared agent instructions here. Keep `CLAUDE.md` and `GEMINI.md` as imports of this file rather than duplicating instructions or README content.
