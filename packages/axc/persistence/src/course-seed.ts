import type { CourseProps } from '@axc/domain';

const c = (n: number, title: string, summary: string, modality: CourseProps['modality'], status: CourseProps['status'], tags: string[]): CourseProps => {
	const id = `course-${String(n).padStart(3, '0')}`;
	const month = String(n).padStart(2, '0');
	return { id, title, summary, modality, status, tags, createdAt: `2026-01-${month}T00:00:00.000Z`, updatedAt: `2026-06-${month}T00:00:00.000Z` };
};

export const courseSeed: CourseProps[] = [
	c(1, 'AI Security Foundations', 'Introductory course on secure AI-assisted development.', 'online', 'active', ['ai', 'security']),
	c(2, 'Cloud Architecture Basics', 'Designing systems for the public cloud.', 'hybrid', 'active', ['cloud', 'architecture']),
	c(3, 'Threat Modeling Workshop', 'Hands-on SECURITY threat modeling.', 'in-person', 'active', ['threat-modeling']),
	c(4, 'Prompt Engineering', 'Working effectively with language models.', 'online', 'draft', ['AI', 'llm']),
	c(5, 'Data Privacy Essentials', 'Handling personal data responsibly.', 'online', 'retired', ['privacy', 'compliance']),
	c(6, 'Agile Leadership', 'Leading teams with agile practices.', 'in-person', 'active', ['leadership', 'agile']),
	c(7, 'Kubernetes in Practice', 'Running workloads on Kubernetes.', 'hybrid', 'draft', ['cloud', 'containers']),
	c(8, 'Secure Coding in TypeScript', 'Avoiding common vulnerabilities.', 'online', 'active', ['typescript', 'appsec']),
	c(9, 'Machine Learning Ops', 'Deploying and monitoring ML models.', 'hybrid', 'active', ['ai', 'mlops']),
	c(10, 'Accessibility Fundamentals', 'Building inclusive interfaces.', 'online', 'active', ['a11y', 'frontend']),
	c(11, 'Incident Response', 'Responding to security incidents.', 'in-person', 'retired', ['security', 'operations']),
	c(12, 'Domain-Driven Design', 'Modeling complex business domains.', 'hybrid', 'active', ['architecture', 'ddd']),
	c(13, 'Technical Writing', 'Writing clear documentation.', 'online', 'draft', ['docs']),
];
