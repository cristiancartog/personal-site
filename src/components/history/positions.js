import { getResume } from '../../services/resumeService.mjs';

/**
 * Keep source order, grouping projects only when the company, role and period match.
 * @param {import('../../models/resume.mjs').ResumeExperience[]} experiences
 */
export function createPositions(experiences) {
    const positions = [];
    const groups = new Map();

    experiences.forEach(experience => {
        const { company, jobTitle, period } = experience;
        const key = JSON.stringify([company, jobTitle, period.startDate, period.endDate]);
        let position = groups.get(key);

        if (!position) {
            position = {
                startDate: period.startDate,
                endDate: period.endDate,
                isCurrent: period.endDate === undefined,
                title: jobTitle,
                company,
                assignments: []
            };
            groups.set(key, position);
            positions.push(position);
        }

        position.assignments.push({
            client: experience.client ?? null,
            name: experience.projectName,
            description: experience.projectSynopsis,
            // The stepper renders plain text; remove resume-only bold markup.
            summary: experience.achievements.map(text => text.replace(/<\/?b>/g, '')).join('\n'),
            skills: experience.skills
                .filter(skill => skill.visible !== false)
                .map(skill => [skill.technology, skill.version].filter(Boolean).join(' '))
        });
    });

    return positions;
}

const positions = createPositions(getResume().experiences);

export default positions;
