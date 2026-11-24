import type { CourseProps } from '@axc/domain';

const c = (n: number, title: string, summary: string, modality: CourseProps['modality'], status: CourseProps['status'], tags: string[], created: string, updated: string): CourseProps => ({
	id: `course-${String(n).padStart(3, '0')}`,
	title,
	summary,
	modality,
	status,
	tags,
	createdAt: `${created}T00:00:00.000Z`,
	updatedAt: `${updated}T00:00:00.000Z`,
});

export const courseSeed: CourseProps[] = [
	c(1, 'AI Security Foundations', 'Introductory course on secure AI-assisted development.', 'online', 'active', ['ai', 'security'], '2026-01-15', '2026-06-01'),
	c(2, 'Secure Coding in TypeScript', 'Practical defensive coding patterns.', 'in-person', 'active', ['security', 'typescript'], '2025-11-02', '2026-03-10'),
	c(3, 'Prompt Engineering Basics', 'Write effective prompts for AI assistants.', 'online', 'active', ['ai', 'prompting'], '2026-02-20', '2026-02-21'),
	c(4, 'Cloud Architecture Patterns', 'Design resilient cloud systems.', 'hybrid', 'active', ['cloud', 'architecture'], '2025-09-12', '2026-04-04'),
	c(5, 'Domain-Driven Design Workshop', 'Model complex domains with aggregates.', 'in-person', 'draft', ['ddd', 'architecture'], '2026-05-01', '2026-05-02'),
	c(6, 'Legacy Mainframe Operations', 'Operating legacy batch systems.', 'in-person', 'retired', ['operations'], '2023-03-03', '2024-01-01'),
	c(7, 'Data Privacy Essentials', 'Privacy regulations and SECURITY controls.', 'online', 'active', ['privacy', 'compliance'], '2025-07-07', '2026-01-20'),
	c(8, 'Machine Learning for Analysts', 'Applied ML without the math overload.', 'hybrid', 'draft', ['ai', 'ml', 'data'], '2026-04-11', '2026-04-12'),
	c(9, 'Accessible Web Design', 'Build inclusive interfaces.', 'online', 'retired', ['accessibility', 'web'], '2024-02-14', '2025-02-14'),
	c(10, 'Incident Response Drills', 'Hands-on breach simulations.', 'hybrid', 'active', ['security', 'operations'], '2025-10-30', '2026-05-15'),
	c(11, 'Agile Team Leadership', 'Lead high-performing agile teams.', 'in-person', 'active', ['leadership', 'agile'], '2025-08-08', '2025-12-12'),
	c(12, 'Testing Strategies', 'Unit, integration and acceptance testing.', 'online', 'active', ['testing', 'quality'], '2026-03-03', '2026-03-30'),
	c(13, 'Kubernetes in Practice', 'Run containers at scale.', 'hybrid', 'retired', ['cloud', 'containers'], '2024-06-06', '2025-06-06'),
];
