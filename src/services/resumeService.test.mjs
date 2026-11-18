import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { createResume } from '../models/resume.mjs';
import { getResume } from './resumeService.mjs';

const source = JSON.parse(readFileSync(new URL('../../resume.json', import.meta.url), 'utf8'));

test('loads the supplied resume and maps all experiences without losing skill metadata', () => {
    const resume = getResume();
    assert.deepEqual(resume.title, source.title);
    assert.deepEqual(resume.contactInfo.linkedIn, source['contact-info']['linked-in']);
    assert.deepEqual(resume.abouts, source.abouts);
    assert.deepEqual(resume.education, source.education);
    assert.deepEqual(resume.certifications, source.certifications);
    assert.equal(resume.experiences.length, source.experiences.length);

    source.experiences.forEach((experience, index) => {
        const model = resume.experiences[index];
        assert.equal(model.jobTitle, experience['job-title']);
        assert.equal(model.company, experience.company);
        assert.equal(model.client, experience.client);
        assert.equal(model.projectName, experience['project-name']);
        assert.equal(model.projectSynopsis, experience['project-synopsis']);
        assert.deepEqual(model.period, {
            startDate: experience.period['start-date'],
            endDate: experience.period['end-date'],
        });
        assert.deepEqual(model.achievements, experience.achievements);
        model.skills.forEach((skill, skillIndex) => {
            const original = experience.skills[skillIndex];
            for (const field of ['technology', 'version', 'proprietary', 'weight', 'visible']) {
                assert.equal(skill[field], original[field]);
            }
        });
        assert.equal(model.skills.length, experience.skills.length);
    });
});

test('caches read-only data so one consumer cannot change another consumer\'s resume', () => {
    const resume = getResume();
    assert.strictEqual(getResume(), resume);
    assert.throws(() => { resume.title.name = 'Changed'; }, TypeError);
    assert.throws(() => { resume.experiences[0].skills.push({ technology: 'Changed' }); }, TypeError);
});

test('accepts omitted optional fields, open periods, and empty required arrays', () => {
    const minimal = {
        title: { name: '', profession: '', occupation: '' },
        'contact-info': {},
        abouts: [],
        education: [],
        experiences: [],
    };
    assert.deepEqual(createResume(minimal).certifications, []);
    assert.equal(createResume(minimal).contactInfo.email, undefined);

    const data = structuredClone(source);
    delete data.experiences[0].period['end-date'];
    data.experiences[0].skills = [{ technology: 'Java', weight: 0, visible: false, proprietary: false }];
    const experience = createResume(data).experiences[0];
    assert.equal(experience.period.endDate, undefined);
    assert.equal(experience.skills[0].weight, 0);
    assert.equal(experience.skills[0].visible, false);
    assert.equal(experience.skills[0].proprietary, false);
});

test('rejects invalid nested data with the source field path, including later experiences', () => {
    const cases = [
        [data => { delete data.title.name; }, 'resume.title.name'],
        [data => { data['contact-info'] = null; }, 'resume.contact-info'],
        [data => { data['contact-info'].email.url = 12; }, 'resume.contact-info.email.url'],
        [data => { data.abouts = 'text'; }, 'resume.abouts'],
        [data => { data.education[0] = null; }, 'resume.education[0]'],
        [data => { data.certifications = null; }, 'resume.certifications'],
        [data => { delete data.experiences[1]['job-title']; }, 'resume.experiences[1].job-title'],
        [data => { data.experiences[1].period = []; }, 'resume.experiences[1].period'],
        [data => { data.experiences[1].achievements = [12]; }, 'resume.experiences[1].achievements[0]'],
        [data => { delete data.experiences[1].skills[0].technology; }, 'resume.experiences[1].skills[0].technology'],
        ...[-0.1, 1.1, '0.5', NaN, Infinity].map(weight => [
            data => { data.experiences[1].skills[0].weight = weight; },
            'resume.experiences[1].skills[0].weight',
        ]),
        [data => { data.experiences[1].skills[0].visible = 'false'; }, 'resume.experiences[1].skills[0].visible'],
    ];

    for (const [change, path] of cases) {
        const data = structuredClone(source);
        change(data);
        assert.throws(() => createResume(data), error => error instanceof TypeError && error.message.startsWith(`${path}:`));
    }
});

test('creates a detached model without modifying the input JSON', () => {
    const data = structuredClone(source);
    const original = structuredClone(data);
    const resume = createResume(data);
    resume.experiences[0].skills[0].technology = 'Changed';
    resume.abouts.push('Changed');
    assert.deepEqual(data, original);
});
