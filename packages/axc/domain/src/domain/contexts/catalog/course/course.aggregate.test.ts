import { describe, expect, it } from 'vitest';
import { Course } from './course.aggregate.ts';

const c = Course.getNewInstance({ id: 'c1', title: 'AI Security', summary: 'Intro', modality: 'online', status: 'active', tags: ['AI'], createdAt: 't', updatedAt: 't' });

describe('Course', () => {
	it('matches keyword in title, summary or tags case-insensitively', () => {
		expect(c.matchesKeyword('security')).toBe(true);
		expect(c.matchesKeyword('INTRO')).toBe(true);
		expect(c.matchesKeyword('ai')).toBe(true);
		expect(c.matchesKeyword('nope')).toBe(false);
	});
	it('matches tag case-insensitively and reports active', () => {
		expect(c.hasTag('ai')).toBe(true);
		expect(c.isActive).toBe(true);
		expect(c.toReference().id).toBe('c1');
	});
});
