import type { CourseProps } from '@axc/domain';

const c = (n: number, title: string, summary: string, modality: CourseProps['modality'], status: CourseProps['status'], tags: string[]): CourseProps => {
	const d = String(n).padStart(2, '0');
	return { id: `course-0${d}`, title, summary, modality, status, tags, createdAt: `2026-01-${d}T00:00:00.000Z`, updatedAt: `2026-06-${d}T00:00:00.000Z` };
};

export const courseSeed: CourseProps[] = [
	c(1, 'AI Security Foundations', 'Introductory course on secure AI-assisted development.', 'online', 'active', ['ai', 'security']),
	c(2, 'Secure Coding in TypeScript', 'Write safer TypeScript services.', 'hybrid', 'active', ['security', 'typescript']),
	c(3, 'Cloud Architecture Basics', 'Design resilient cloud systems.', 'in-person', 'active', ['cloud', 'architecture']),
	c(4, 'Prompt Engineering', 'Practical prompting for developers.', 'online', 'draft', ['ai', 'llm']),
	c(5, 'Legacy Mainframe Ops', 'Operating classic mainframes.', 'in-person', 'retired', ['ops']),
	c(6, 'Data Privacy Essentials', 'Handling personal data responsibly.', 'online', 'active', ['privacy', 'compliance']),
	c(7, 'Kubernetes in Practice', 'Run containers at scale.', 'hybrid', 'draft', ['cloud', 'containers']),
	c(8, 'Threat Modeling Workshop', 'Hands-on threat modeling for teams.', 'in-person', 'active', ['security', 'design']),
	c(9, 'Machine Learning Ops', 'Ship and monitor ML models.', 'online', 'retired', ['ai', 'ops']),
	c(10, 'Accessible Web Design', 'Build inclusive web interfaces.', 'hybrid', 'active', ['web', 'accessibility']),
	c(11, 'Domain-Driven Design', 'Model complex business domains.', 'online', 'active', ['architecture', 'design']),
	c(12, 'Incident Response Drills', 'Practice responding to security incidents.', 'hybrid', 'retired', ['security', 'ops']),
];
