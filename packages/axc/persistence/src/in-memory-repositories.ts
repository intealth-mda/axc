import { Course, type CourseProps, type CourseRepository, EnrollmentRequest, type EnrollmentRequestFilter, type EnrollmentRequestRepository, type Justification, type LearnerEmail } from '@axc/domain';
import { NotFoundError } from '@cellix/domain-seedwork/repository';

class InMemoryStore<T extends { id: string }> {
	protected readonly items = new Map<string, T>();
	get(id: string): Promise<T> {
		const item = this.items.get(id);
		return item ? Promise.resolve(item) : Promise.reject(new NotFoundError(`${id} not found`));
	}
	getById(id: string): Promise<T | undefined> {
		return Promise.resolve(this.items.get(id));
	}
	save(item: T): Promise<T> {
		this.items.set(item.id, item);
		return Promise.resolve(item);
	}
}

export class InMemoryCourseRepository extends InMemoryStore<Course> implements CourseRepository {
	constructor(seed: CourseProps[] = []) {
		super();
		for (const p of seed) this.items.set(p.id, this.getNewInstance(p));
	}
	getNewInstance(props: CourseProps): Course {
		return new Course(props, undefined);
	}
	findAll(): Promise<Course[]> {
		return Promise.resolve([...this.items.values()]);
	}
}

export class InMemoryEnrollmentRequestRepository extends InMemoryStore<EnrollmentRequest> implements EnrollmentRequestRepository {
	getNewInstance(id: string, courseId: string, learnerEmail: LearnerEmail, justification: Justification, now: string): EnrollmentRequest {
		return EnrollmentRequest.create(id, courseId, learnerEmail, justification, now);
	}
	find(filter: EnrollmentRequestFilter): Promise<EnrollmentRequest[]> {
		const email = filter.learnerEmail?.toLowerCase();
		return Promise.resolve(
			[...this.items.values()].filter((r) => {
				const p = r.props;
				return (!filter.status || p.status === filter.status) && (!filter.courseId || p.courseId === filter.courseId) && (!email || p.learnerEmail.toLowerCase() === email);
			}),
		);
	}
}
