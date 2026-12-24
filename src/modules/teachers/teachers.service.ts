import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateTeacherDto } from './dto/create.teacher.dto.js';
import argon from "argon2"
import { Roles } from '../../../generated/prisma/enums.js';
@Injectable()
export class TeachersService {
    constructor(private prisma : PrismaService){}

    // private async checkBranch(user:{branch_id:number,center_id:number,role:Roles}, branch_id:number): Promise<void> {

    //     const existBranch = await this.prisma.branch.findFirst({
    //         where: {
    //             id: branch_id
    //         }
    //     });

    //     if (!existBranch) {
    //         throw new NotFoundException('Branch not found');
    //     }

    //     // Admin faqat o'z branchida ishlay oladi
    //     if (
    //         user.role === Roles.admin &&
    //         user.branch_id !== branch_id
    //     ) {
    //         throw new ForbiddenException(
    //             "You haven't permission this branch"
    //         );
    //     }

    //     // Creator faqat o'z centeridagi branchlarda ishlay oladi
    //     if (user.role === Roles.creator) {

    //         const existBranches = await this.prisma.branch.findMany({
    //             where: {
    //                 center_id: user.center_id
    //             },
    //             select: {
    //                 id: true
    //             }
    //         });

    //         const branchIds = existBranches.map(
    //             branch => branch.id
    //         );

    //         if (!branchIds.includes(branch_id)) {
    //             throw new ForbiddenException(
    //                 "You haven't permission this branch"
    //             );
    //         }
    //     }
    // }

    async getAllTeachers(){
        let teachers = await this.prisma.user.findMany({
            where:{
                role:Roles.teacher  
            }
        })

        return {
            success : true,
            data : teachers
        }
    }

    async createTeacher(
        payload: CreateTeacherDto,
        user: NonNullable<Express.Request['user']>,
        filename?: string
    ) {
        await this.prisma.user.create({
            data: {
                fullname: payload.fullname,
                phone: payload.phone,
                email: payload.email,
                role: payload.role,
                birth_date: new Date(payload.birth_date),
                gender: payload.gender,
                password: await argon.hash(payload.password),
                photo: filename ?? null,
                branch_id: user.branch_id
            }
        });
    
        return {
            success: true,
            message: 'Teacher created'
        };
    }


async getTeacherById(id: number) {
    const teacher = await this.prisma.user.findFirst({
        where: {
            id,
            role: Roles.teacher
        }
    });

    if (!teacher) {
        throw new NotFoundException('Teacher not found');
    }

    return {
        success: true,
        data: teacher
    };
}

async updateTeacher(
    id: number,
    payload: CreateTeacherDto
) {
    const teacher = await this.prisma.user.findFirst({
        where: {
            id,
            role: Roles.teacher
        }
    });

    if (!teacher) {
        throw new NotFoundException('Teacher not found');
    }

    const updatedTeacher = await this.prisma.user.update({
        where: { id },
        data: {
            fullname: payload.fullname,
            phone: payload.phone,
            email: payload.email,
            role: payload.role,
            birth_date: new Date(payload.birth_date),
            gender: payload.gender,
            password: await argon.hash(payload.password)
        }
    });

    return {
        success: true,
        message: 'Teacher updated',
        data: updatedTeacher
    };
}

async deleteTeacher(id: number) {
    const teacher = await this.prisma.user.findFirst({
        where: {
            id,
            role: Roles.teacher
        }
    });

    if (!teacher) {
        throw new NotFoundException('Teacher not found');
    }

    await this.prisma.user.delete({
        where: { id }
    });

    return {
        success: true,
        message: 'Teacher deleted'
    };
}

}
