import assert from 'node:assert/strict';
import test from 'node:test';
import positions, { createPositions } from './positions.js';
import { getResume } from '../../services/resumeService.mjs';

test('maps every resume project into the timeline without modifying the cached resume', () => {
    const resume = getResume();
    const original = structuredClone(resume);
    const assignments = positions.flatMap(position => position.assignments);
    assert.equal(assignments.length, resume.experiences.length);
    assert.equal(positions[0].company, resume.experiences[0].company);

    for (const experience of resume.experiences) {
        const position = positions.find(position =>
            position.company === experience.company && position.title === experience.jobTitle &&
            position.startDate === experience.period.startDate && position.endDate === experience.period.endDate);
        assert.ok(position);
        assert.equal(position.isCurrent, experience.period.endDate === undefined);
        const assignment = position.assignments.find(assignment => assignment.name === experience.projectName);
        assert.equal(assignment.client, experience.client ?? null);
        assert.equal(assignment.description, experience.projectSynopsis);
        assert.equal(assignment.summary, experience.achievements.map(text => text.replace(/<\/?b>/g, '')).join('\n'));
        assert.equal(assignment.skills.length, experience.skills.filter(skill => skill.visible !== false).length);
    }

    const mapped = createPositions(resume.experiences);
    mapped[0].assignments[0].skills.push('Changed');
    assert.deepEqual(resume, original);
    assert.strictEqual(getResume(), resume);
});

const experience = {
    company: 'Company',
    jobTitle: 'Developer',
    period: { startDate: '2020-01-01', endDate: '2021-12-31' },
    projectName: 'First',
    projectSynopsis: 'Project synopsis',
    achievements: ['<b>Saved 50%</b> of the users’ time.', 'Delivered earlier.'],
    skills: [{ technology: 'Java', version: '21' }, { technology: 'SQL' }]
};

test('groups matching jobs while preserving source and assignment order', () => {
    const mapped = createPositions([
        experience,
        { ...experience, company: 'Other company', projectName: 'Second' },
        { ...experience, projectName: 'Third' }
    ]);
    assert.deepEqual(mapped.map(position => position.company), ['Company', 'Other company']);
    assert.deepEqual(mapped[0].assignments.map(assignment => assignment.name), ['First', 'Third']);
    assert.equal(mapped[0].assignments[0].summary, 'Saved 50% of the users’ time.\nDelivered earlier.');
    assert.deepEqual(mapped[0].assignments[0].skills, ['Java 21', 'SQL']);
});

test('keeps different roles and employment periods separate, including current jobs', () => {
    const mapped = createPositions([
        experience,
        { ...experience, jobTitle: 'Tech Lead' },
        { ...experience, period: { startDate: '2022-01-01', endDate: '2023-12-31' } },
        { ...experience, period: { startDate: '2022-01-01' } }
    ]);
    assert.equal(mapped.length, 4);
    assert.deepEqual(mapped.map(position => position.isCurrent), [false, false, false, true]);
    assert.equal(mapped[3].endDate, undefined);
});

test('handles empty arrays, an optional client, and skill display metadata', () => {
    assert.deepEqual(createPositions([]), []);
    const [position] = createPositions([{
        ...experience,
        client: 'Client',
        achievements: [],
        skills: [
            { technology: 'Hidden', visible: false },
            { technology: 'Java', version: '21', visible: true, weight: 0 },
            { technology: 'Internal', proprietary: true },
            { technology: 'SQL' }
        ]
    }]);
    assert.equal(position.assignments[0].client, 'Client');
    assert.equal(position.assignments[0].summary, '');
    assert.deepEqual(position.assignments[0].skills, ['Java 21', 'Internal', 'SQL']);
    assert.equal(createPositions([experience])[0].assignments[0].client, null);
});
