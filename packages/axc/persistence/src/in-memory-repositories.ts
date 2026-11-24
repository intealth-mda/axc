import { Course, type CourseProps, type CourseRepository, EnrollmentRequest, type EnrollmentRequestRepository, type NewEnrollmentRequest } from '@axc/domain';
import { NotFoundError } from '@cellix/domain-seedwork/repository';
import { courseSeed } from './course-seed.ts';

abstract class InMemoryRepository<T extends { id: string }> {
	protected readonly items = new Map<string, T>();
	getById(id: string): Promise<T | undefined> {
		return Promise.resolve(this.items.get(id));
	}
	async get(id: string): Promise<T> {
		const item = await this.getById(id);
		if (!item) {
			throw new NotFoundError(`${id} not found`);
		}
		return item;
	}
	save(item: T): Promise<T> {
		this.items.set(item.id, item);
		return Promise.resolve(item);
	}
	list(): Promise<T[]> {
		return Promise.resolve([...this.items.values()]);
	}
}

export class InMemoryCourseRepository extends InMemoryRepository<Course> implements CourseRepository {
	constructor(seed: CourseProps[] = courseSeed) {
		super();
		for (const props of seed) {
			this.items.set(props.id, Course.getNewInstance(props));
		}
	}
	getNewInstance(props: CourseProps): Course {
		return Course.getNewInstance(props);
	}
}

export class InMemoryEnrollmentRequestRepository extends InMemoryRepository<EnrollmentRequest> implements EnrollmentRequestRepository {
	getNewInstance(id: string, input: NewEnrollmentRequest, now: string): EnrollmentRequest {
		return EnrollmentRequest.getNewInstance(id, input, now);
	}
}
