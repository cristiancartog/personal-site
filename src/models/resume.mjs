/**
 * Application models for resume-schema.json. JSON keys containing hyphens are
 * exposed as camelCase properties. Dates remain strings, as defined by the schema.
 *
 * @typedef {Object} ResumeTitle
 * @property {string} name
 * @property {string} profession
 * @property {string} occupation
 *
 * @typedef {Object} ResumeLink
 * @property {string} [label]
 * @property {string} [url]
 *
 * @typedef {Object} ResumeContactInfo
 * @property {string} [location]
 * @property {string} [phone]
 * @property {ResumeLink} [email]
 * @property {ResumeLink} [linkedIn]
 * @property {ResumeLink} [github]
 * @property {ResumeLink} [website]
 *
 * @typedef {Object} ResumePeriod
 * @property {string} startDate
 * @property {string} [endDate] Absent for an ongoing experience.
 *
 * @typedef {Object} ResumeSkill
 * @property {string} technology
 * @property {string} [version]
 * @property {boolean} [proprietary]
 * @property {number} [weight] Between 0 and 1, inclusive.
 * @property {boolean} [visible]
 *
 * @typedef {Object} ResumeExperience
 * @property {string} jobTitle
 * @property {string} company
 * @property {string} [client]
 * @property {ResumePeriod} period
 * @property {string} projectName
 * @property {string} projectSynopsis
 * @property {string[]} achievements
 * @property {ResumeSkill[]} skills
 *
 * @typedef {Object} Resume
 * @property {ResumeTitle} title
 * @property {ResumeContactInfo} contactInfo
 * @property {string[]} abouts Text is preserved, including HTML and placeholders.
 * @property {string[]} education
 * @property {string[]} certifications Defaults to [] when omitted.
 * @property {ResumeExperience[]} experiences Kept in the source file's order.
 */

/** @param {unknown} value @param {string} path */
function readObject(value, path) {
    if (value === null || typeof value !== 'object' || Array.isArray(value)) {
        throw new TypeError(`${path}: expected an object`);
    }
    return /** @type {Record<string, unknown>} */ (value);
}

/** @param {unknown} value @param {string} path */
function readString(value, path) {
    if (typeof value !== 'string') {
        throw new TypeError(`${path}: expected a string`);
    }
    return value;
}

/** @param {unknown} value @param {string} path */
function readBoolean(value, path) {
    if (typeof value !== 'boolean') {
        throw new TypeError(`${path}: expected a boolean`);
    }
    return value;
}

/** @param {unknown} value @param {string} path */
function readWeight(value, path) {
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 1) {
        throw new TypeError(`${path}: expected a number between 0 and 1`);
    }
    return value;
}

/**
 * @template T
 * @param {unknown} value
 * @param {string} path
 * @param {(value: unknown, path: string) => T} read
 * @returns {T | undefined}
 */
function readOptional(value, path, read) {
    return value === undefined ? undefined : read(value, path);
}

/**
 * @template T
 * @param {unknown} value
 * @param {string} path
 * @param {(value: unknown, path: string) => T} read
 * @returns {T[]}
 */
function readArray(value, path, read) {
    if (!Array.isArray(value)) {
        throw new TypeError(`${path}: expected an array`);
    }
    return value.map((item, index) => read(item, `${path}[${index}]`));
}

/** @param {unknown} value @param {string} path @returns {ResumeLink} */
function readLink(value, path) {
    const link = readObject(value, path);
    return {
        label: readOptional(link.label, `${path}.label`, readString),
        url: readOptional(link.url, `${path}.url`, readString),
    };
}

/** @param {unknown} value @param {string} path @returns {ResumeSkill} */
function readSkill(value, path) {
    const skill = readObject(value, path);
    return {
        technology: readString(skill.technology, `${path}.technology`),
        version: readOptional(skill.version, `${path}.version`, readString),
        proprietary: readOptional(skill.proprietary, `${path}.proprietary`, readBoolean),
        weight: readOptional(skill.weight, `${path}.weight`, readWeight),
        visible: readOptional(skill.visible, `${path}.visible`, readBoolean),
    };
}

/** @param {unknown} value @param {string} path @returns {ResumeExperience} */
function readExperience(value, path) {
    const experience = readObject(value, path);
    const period = readObject(experience.period, `${path}.period`);
    return {
        jobTitle: readString(experience['job-title'], `${path}.job-title`),
        company: readString(experience.company, `${path}.company`),
        client: readOptional(experience.client, `${path}.client`, readString),
        period: {
            startDate: readString(period['start-date'], `${path}.period.start-date`),
            endDate: readOptional(period['end-date'], `${path}.period.end-date`, readString),
        },
        projectName: readString(experience['project-name'], `${path}.project-name`),
        projectSynopsis: readString(experience['project-synopsis'], `${path}.project-synopsis`),
        achievements: readArray(experience.achievements, `${path}.achievements`, readString),
        skills: readArray(experience.skills, `${path}.skills`, readSkill),
    };
}

/**
 * Validate parsed JSON and create a detached application model. Unknown fields
 * are ignored. Optional fields may be omitted, but explicit nulls are invalid.
 * This validates the resume domain, not arbitrary JSON Schema documents.
 *
 * @param {unknown} value Parsed resume JSON.
 * @returns {Resume}
 * @throws {TypeError} If a known field has a missing or invalid value.
 */
export function createResume(value) {
    const resume = readObject(value, 'resume');
    const title = readObject(resume.title, 'resume.title');
    const contact = readObject(resume['contact-info'], 'resume.contact-info');

    return {
        title: {
            name: readString(title.name, 'resume.title.name'),
            profession: readString(title.profession, 'resume.title.profession'),
            occupation: readString(title.occupation, 'resume.title.occupation'),
        },
        contactInfo: {
            location: readOptional(contact.location, 'resume.contact-info.location', readString),
            phone: readOptional(contact.phone, 'resume.contact-info.phone', readString),
            email: readOptional(contact.email, 'resume.contact-info.email', readLink),
            linkedIn: readOptional(contact['linked-in'], 'resume.contact-info.linked-in', readLink),
            github: readOptional(contact.github, 'resume.contact-info.github', readLink),
            website: readOptional(contact.website, 'resume.contact-info.website', readLink),
        },
        abouts: readArray(resume.abouts, 'resume.abouts', readString),
        education: readArray(resume.education, 'resume.education', readString),
        certifications: readOptional(resume.certifications, 'resume.certifications',
            (items, path) => readArray(items, path, readString)) ?? [],
        experiences: readArray(resume.experiences, 'resume.experiences', readExperience),
    };
}
