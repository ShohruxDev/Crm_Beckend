import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import argon from "argon2"
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateAdminDto } from './dto/create.admins.dto.js';
import { Roles } from '../../../generated/prisma/enums.js';

@Injectable()
export class AdminsService {
    constructor(private prisma : PrismaService){}

    private async checkBranch(user:{branch_id:number,center_id:number,role:Roles}, branch_id:number): Promise<void> {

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

    async getAllAdmins(){
        let admins = await this.prisma.user.findMany({
            where:{
                role:Roles.admin  
            }
        })

        return {
            success : true,
            data : admins
        }
    }

    async getAdminById(
        id: number,
        user: NonNullable<Express.Request['user']>
    ) {
        const existAdmin = await this.prisma.user.findUnique({
            where: {
                id
            }
        });
    
        if (!existAdmin || existAdmin.role !== Roles.admin) {
            throw new NotFoundException('Admin not found');
        }
    
        if (existAdmin.branch_id === null) {
            throw new BadRequestException('Admin branch not found');
        }
    
        await this.checkBranch(user, existAdmin.branch_id);
    
        return {
            success: true,
            data: existAdmin
        };
    }
    async createAdmin(
        payload: CreateAdminDto,
        user: NonNullable<Express.Request['user']>,
        filename?: string
    ) {

      await this.checkBranch(user,payload.branch_id)
      await this.prisma.user.create({
        data:{
            fullname:payload.fullname,
            phone:payload.phone,
            email:payload.email,
            role:payload.role,
            birth_date:new Date(payload.birth_date),
            gender:payload.gender,
            password: await argon.hash(payload.password),
            photo:filename ?? null,
            branch_id: payload.branch_id
        }
      })

      return {
        success :true,
        message : "Admin created"
      }
    }

    async updateAdmin(
        id: number,
        payload: CreateAdminDto,
        user: NonNullable<Express.Request['user']>
    ) {
        const existAdmin = await this.prisma.user.findUnique({
            where: {
                id
            }
        });
    
        if (!existAdmin || existAdmin.role !== Roles.admin) {
            throw new NotFoundException('Admin not found');
        }
    
        if (existAdmin.branch_id === null) {
            throw new BadRequestException('Admin branch not found');
        }
    
        await this.checkBranch(user, existAdmin.branch_id);
    
        if (payload.branch_id !== undefined) {
            await this.checkBranch(user, payload.branch_id);
        }
    
        const updateData: any = {
            ...(payload.fullname !== undefined && {
                fullname: payload.fullname
            }),
    
            ...(payload.phone !== undefined && {
                phone: payload.phone
            }),
    
            ...(payload.email !== undefined && {
                email: payload.email
            }),
    
            ...(payload.birth_date !== undefined && {
                birth_date: new Date(payload.birth_date)
            }),
    
            ...(payload.gender !== undefined && {
                gender: payload.gender
            }),
    
            ...(payload.branch_id !== undefined && {
                branch_id: payload.branch_id
            })
        };
    
        if (payload.password) {
            updateData.password = await argon.hash(payload.password);
        }
    
        await this.prisma.user.update({
            where: {
                id
            },
            data: updateData
        });
    
        return {
            success: true,
            message: 'Admin updated successfully'
        };
    }

    async deleteAdmin(
        id: number,
        user: NonNullable<Express.Request['user']>
    ) {
        const existAdmin = await this.prisma.user.findUnique({
            where: {
                id
            }
        });
    
        if (!existAdmin || existAdmin.role !== Roles.admin) {
            throw new NotFoundException('Admin not found');
        }
    
        if (existAdmin.branch_id === null) {
            throw new BadRequestException('Admin branch not found');
        }
    
        await this.checkBranch(user, existAdmin.branch_id);
    
        await this.prisma.user.delete({
            where: {
                id
            }
        });
    
        return {
            success: true,
            message: 'Admin deleted successfully'
        };
    }
}
