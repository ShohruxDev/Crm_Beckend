
import {
    ConflictException,
    Injectable,
    NotFoundException
} from '@nestjs/common';

import { PrismaService } from '../../core/database/prisma.service.js';
import { createBranchdto } from './dto/create.dto.js';
import { UpdateBranchDto } from './dto/update.branch.dto.js';

@Injectable()
export class BranchesService {

    constructor(private prisma: PrismaService) {}

    // GET MY BRANCHES
    async getMyBranches(user: { center_id: number }) {

        const branches = await this.prisma.branch.findMany({
            where: {
                center_id: user.center_id,
                status: 'active'
            }
        });

        return {
            success: true,
            data: branches
        };
    }

    // GET BRANCH BY ID
    async getBranchById(
        id: number,
        user: { center_id: number }
    ) {
        const branch = await this.prisma.branch.findFirst({
            where: {
                id,
                center_id: user.center_id
            }
        });

        if (!branch) {
            throw new NotFoundException('Branch not found');
        }

        return {
            success: true,
            data: branch
        };
    }

    // CREATE BRANCH
    async createBranch(
        payload: createBranchdto,
        user: { center_id: number }
    ) {

        const existBranch = await this.prisma.branch.findFirst({
            where: {
                center_id: user.center_id,
                OR: [
                    { phone: payload.phone },
                    { name: payload.name }
                ]
            }
        });

        if (existBranch) {
            throw new ConflictException('Branch already exists');
        }

        const branch = await this.prisma.branch.create({
            data: {
                name: payload.name,
                phone: payload.phone,
                address: payload.adress,
                center_id: user.center_id
            }
        });

        return {
            success: true,
            message: 'Branch created!',
            data: branch
        };
    }

    // UPDATE BRANCH
    async updateBranch(
        id: number,
        payload: UpdateBranchDto,
        user: { center_id: number }
    ) {

        const existBranch = await this.prisma.branch.findFirst({
            where: {
                id,
                center_id: user.center_id
            }
        });

        if (!existBranch) {
            throw new NotFoundException('Branch not found');
        }

        const existDuplicate = await this.prisma.branch.findFirst({
            where: {
                center_id: user.center_id,
                id: { not: id },
                OR: [
                    ...(payload.name
                        ? [{ name: payload.name }]
                        : []),

                    ...(payload.phone
                        ? [{ phone: payload.phone }]
                        : [])
                ]
            }
        });

        if (existDuplicate) {
            throw new ConflictException(
                'Branch name or phone already exists'
            );
        }

        const updatedBranch = await this.prisma.branch.update({
            where: {
                id
            },
            data: {
                ...(payload.name !== undefined && {
                    name: payload.name
                }),

                ...(payload.phone !== undefined && {
                    phone: payload.phone
                }),

                ...(payload.adress !== undefined && {
                    address: payload.adress
                })
            }
        });

        return {
            success: true,
            message: 'Branch updated successfully',
            data: updatedBranch
        };
    }

    // DELETE BRANCH
    async deleteBranch(
        id: number,
        user: { center_id: number }
    ) {

        const existBranch = await this.prisma.branch.findFirst({
            where: {
                id,
                center_id: user.center_id
            }
        });

        if (!existBranch) {
            throw new NotFoundException('Branch not found');
        }

        await this.prisma.branch.delete({
            where: {
                id
            }
        });

        return {
            success: true,
            message: 'Branch deleted successfully'
        };
    }
}
