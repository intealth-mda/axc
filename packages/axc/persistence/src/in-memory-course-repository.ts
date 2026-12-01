import { Course, type CourseProps, type CourseRepository, type NewCourse } from '@axc/domain';
import { NotFoundError } from '@cellix/domain-seedwork/repository';
import { courseSeed } from './course-seed.ts';

export class InMemoryCourseRepository implements CourseRepository {
	private readonly items = new Map<string, Course>();
	constructor(seed: CourseProps[] = courseSeed) {
		for (const p of seed) this.items.set(p.id, new Course(p, undefined));
	}
	getNewInstance(id: string, input: NewCourse, now: string): Course {
		return Course.create(id, input, now);
	}
	get(id: string): Promise<Course> {
		const c = this.items.get(id);
		return c ? Promise.resolve(c) : Promise.reject(new NotFoundError(`course ${id} not found`));
	}
	getById(id: string): Promise<Course> {
		return this.get(id);
	}
	save(item: Course): Promise<Course> {
		this.items.set(item.id, item);
		return Promise.resolve(item);
	}
	findAll(): Promise<Course[]> {
		return Promise.resolve([...this.items.values()]);
	}
}
