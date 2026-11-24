import { Course, type CourseProps, type CourseRepository } from '@axc/domain';
import { NotFoundError } from '@cellix/domain-seedwork/repository';

export class InMemoryCourseRepository implements CourseRepository {
	readonly #items = new Map<string, Course>();
	constructor(seed: readonly CourseProps[] = []) {
		for (const p of seed) this.#items.set(p.id, Course.getNewInstance(p));
	}
	getNewInstance(props: CourseProps): Course {
		return Course.getNewInstance(props);
	}
	getById(id: string): Promise<Course> {
		const c = this.#items.get(id);
		return c ? Promise.resolve(c) : Promise.reject(new NotFoundError(`course ${id} not found`));
	}
	get(id: string): Promise<Course> {
		return this.getById(id);
	}
	save(item: Course): Promise<Course> {
		this.#items.set(item.id, item);
		return Promise.resolve(item);
	}
	getAll(): Promise<Course[]> {
		return Promise.resolve([...this.#items.values()]);
	}
}
