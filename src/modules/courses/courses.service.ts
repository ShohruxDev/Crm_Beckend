
import {
    ConflictException,
    ForbiddenException,
    Injectable,
    NotFoundException
} from '@nestjs/common';

import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateCourseDto } from './dto/create.dto.js';
import { Roles, Status } from '../../../generated/prisma/enums.js';
import { UpdateCourseDto } from './dto/update.dto.js';

type UserPayload = {
    branch_id: number;
    center_id: number;
    role: Roles;
};

@Injectable()
export class CoursesService {
    constructor(
        private prisma: PrismaService
    ) {}

    private async checkBranch(
        user: UserPayload,
        branch_id: number
    ): Promise<void> {

        const existBranch = await this.prisma.branch.findFirst({
            where: {
                id: branch_id
            }
        });

        if (!existBranch) {
            throw new NotFoundException('Branch not found');
        }

        if (
            user.role === Roles.admin &&
            user.branch_id !== branch_id
        ) {
            throw new ForbiddenException(
                "You haven't permission this branch"
            );
        }

        if (user.role === Roles.creator) {

            const existBranches = await this.prisma.branch.findMany({
                where: {
                    center_id: user.center_id
                },
                select: {
                    id: true
                }
            });

            const branchIds = existBranches.map(
                branch => branch.id
            );

            if (!branchIds.includes(branch_id)) {
                throw new ForbiddenException(
                    "You haven't permission this branch"
                );
            }
        }
    }

    async getCourses(
        branchId: number,
        user: UserPayload
    ) {

        await this.checkBranch(user, branchId);

        const courses = await this.prisma.course.findMany({
            where: {
                branch_id: branchId,
                status: Status.active
            }
        });

        return {
            success: true,
            data: courses
        };
    }

    async creteCourse(
        payload: CreateCourseDto,
        user: UserPayload
    ) {

        await this.checkBranch(
            user,
            payload.branch_id
        );

        const existCourse = await this.prisma.course.findFirst({
            where: {
                name: payload.name,
                branch_id: payload.branch_id
            }
        });

        if (existCourse) {
            throw new ConflictException(
                'This course already exist this branch'
            );
        }

        await this.prisma.course.create({
            data: {
                name: payload.name,
                branch_id: payload.branch_id,
                duration_hourse: payload.duration_hourse,
                duration_month: payload.duration_month,
                price: payload.price,
                description: payload.description
            }
        });

        return {
            success: true,
            message: 'Course created successfully'
        };
    }


    // GET ALL
    async getAll(user: UserPayload) {
        let branchIds: number[] = [];

        if (user.role === Roles.admin) {
            branchIds = [user.branch_id];
        }

        if (user.role === Roles.creator) {
            const branches = await this.prisma.branch.findMany({
                where: {
                    center_id: user.center_id
                },
                select: {
                    id: true
                }
            });

            branchIds = branches.map(branch => branch.id);
        }

        const courses = await this.prisma.course.findMany({
            where: {
                branch_id: {
                    in: branchIds
                },
                status: Status.active
            }
        });

        return {
            success: true,
            data: courses
        };
    }

    // PUT
    async updateCourse(
        id: number,
        payload: UpdateCourseDto,
        user: UserPayload
    ) {
        const existCourse = await this.prisma.course.findUnique({
            where: { id }
        });

        if (!existCourse) {
            throw new NotFoundException('Course not found');
        }

        // Eski branch uchun ruxsatni tekshirish
        await this.checkBranch(user, existCourse.branch_id);

        // Yangi branch berilgan bo'lsa, uni ham tekshirish
        if (payload.branch_id !== undefined) {
            await this.checkBranch(user, payload.branch_id);
        }

        const updatedCourse = await this.prisma.course.update({
            where: { id },
            data: {
                ...payload
            }
        });

        return {
            success: true,
            message: 'Course updated successfully',
            data: updatedCourse
        };
    }

    // DELETE
    async deleteCourse(id: number, user: UserPayload) {
        const existCourse = await this.prisma.course.findUnique({
            where: { id }
        });

        if (!existCourse) {
            throw new NotFoundException('Course not found');
        }

        await this.checkBranch(user, existCourse.branch_id);

        await this.prisma.course.delete({
            where: { id }
        });

        return {
            success: true,
            message: 'Course deleted successfully'
        };
    }

}
