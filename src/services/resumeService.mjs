import resumeData from '../../resume.json' with { type: 'json' };
import { createResume } from '../models/resume.mjs';

/**
 * Freeze nested records and arrays so consumers can safely share the cached data.
 * @template T
 * @param {T} value
 * @returns {T}
 */
function freeze(value) {
    if (value !== null && typeof value === 'object') {
        Object.values(value).forEach(freeze);
        Object.freeze(value);
    }
    return value;
}

/** @type {import('../models/resume.mjs').Resume | undefined} */
let cachedResume;

/**
 * Read the project-root resume.json, validate it, and cache the application model.
 * Vite bundles the JSON, so this works offline and requires no HTTP request.
 * Edit resume.json to update the content; production updates require a rebuild.
 *
 * @returns {import('../models/resume.mjs').Resume} Shared, deeply frozen data.
 * @throws {TypeError} If the resume data is invalid.
 */
export function getResume() {
    cachedResume ??= freeze(createResume(resumeData));
    return cachedResume;
}
