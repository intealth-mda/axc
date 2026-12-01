import type { CourseProps } from '@axc/domain';

const c = (n: number, title: string, summary: string, modality: CourseProps['modality'], status: CourseProps['status'], tags: string[], createdAt: string, updatedAt: string): CourseProps => ({
	id: `course-${String(n).padStart(3, '0')}`,
	title,
	summary,
	modality,
	status,
	tags,
	createdAt: `${createdAt}T00:00:00.000Z`,
	updatedAt: `${updatedAt}T00:00:00.000Z`,
});

export const courseSeed: CourseProps[] = [
	c(1, 'AI Security Foundations', 'Introductory course on secure AI-assisted development.', 'online', 'active', ['ai', 'security'], '2026-01-15', '2026-06-01'),
	c(2, 'Clinical Skills Workshop', 'Hands-on practice of patient examination.', 'in-person', 'active', ['clinical', 'skills'], '2025-03-10', '2026-02-01'),
	c(3, 'Data Privacy Essentials', 'Protecting personal data and SECURITY of records.', 'hybrid', 'active', ['privacy', 'compliance'], '2025-07-01', '2026-05-12'),
	c(4, 'Machine Learning Basics', 'Supervised and unsupervised learning concepts.', 'online', 'draft', ['AI', 'ml'], '2026-04-20', '2026-04-21'),
	c(5, 'Leadership in Healthcare', 'Leading teams in clinical settings.', 'in-person', 'retired', ['leadership'], '2023-09-01', '2024-01-01'),
	c(6, 'Medical Ethics', 'Ethical frameworks for practitioners.', 'hybrid', 'draft', ['ethics', 'clinical'], '2026-02-02', '2026-03-03'),
	c(7, 'Cloud Fundamentals', 'Core cloud computing services.', 'online', 'retired', ['cloud', 'Security'], '2024-05-05', '2025-01-10'),
	c(8, 'Patient Communication', 'Effective conversations with patients.', 'in-person', 'active', ['communication'], '2025-11-11', '2025-12-12'),
	c(9, 'Prompt Engineering', 'Writing effective prompts for AI assistants.', 'online', 'active', ['ai', 'prompting'], '2026-03-01', '2026-07-01'),
	c(10, 'Research Methods', 'Designing and evaluating studies.', 'hybrid', 'retired', ['research'], '2022-06-06', '2023-06-06'),
	c(11, 'Emergency Response', 'Triage and first response protocols.', 'in-person', 'draft', ['emergency', 'clinical'], '2026-05-05', '2026-05-06'),
	c(12, 'Zero Trust Networking', 'Network design where nothing is trusted by default.', 'online', 'active', ['networking', 'cloud'], '2025-08-08', '2026-08-08'),
];
