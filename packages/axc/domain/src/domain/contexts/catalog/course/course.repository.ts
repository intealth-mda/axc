import type { Repository } from '@cellix/domain-seedwork/repository';
import type { Course, NewCourse } from './course.aggregate.ts';

export interface CourseRepository extends Repository<Course> {
	getNewInstance(id: string, input: NewCourse, now: string): Course;
	getById(id: string): Promise<Course>;
	findAll(): Promise<Course[]>;
}
