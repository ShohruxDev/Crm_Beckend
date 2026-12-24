import {
    BadRequestException,
    Injectable
} from '@nestjs/common';

import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateCreatorDto } from './dto/create.creator.dto.js';
import { UpdateCreatorDto } from './dto/update.creator.dto.js';
import { RedisService } from '../../common/redis/redis.service.js';

import argon from 'argon2';

@Injectable()
export class CreatorsService {

    constructor(
        private prisma: PrismaService,
        private redisService: RedisService
    ) {}

    async getAllCreators() {
        const creators = await this.prisma.creator.findMany({
            select: {
                id: true,
                fullname: true,
                phone: true,
                email: true,
                status: true,
                created_at: true
            },
            orderBy: {
                created_at: 'desc'
            }
        });

        return {
            success: true,
            data: creators
        };
    }

    async createCreator(payload: CreateCreatorDto) {

        const existOtp = await this.redisService.get(payload.email);

        if (!existOtp || existOtp !== String(payload.otp)) {
            throw new BadRequestException('OTP code is wrong');
        }

        const hashPassword = await argon.hash(payload.password);

        const creator = await this.prisma.creator.create({
            data: {
                fullname: payload.fullname,
                phone: payload.phone,
                email: payload.email,
                password: hashPassword,
                center_id: payload.center_id
            },
            select: {
                id: true,
                fullname: true,
                phone: true,
                email: true,
                status: true,
                created_at: true
            }
        });

        await this.redisService.del(payload.email);

        return {
            success: true,
            message: 'Creator created successfully',
            data: creator
        };
    }

    async updateCreator(id: number, payload: UpdateCreatorDto) {

        const exist = await this.prisma.creator.findUnique({
            where: { id }
        });

        if (!exist) {
            throw new BadRequestException('Creator not found');
        }

        const data = { ...payload };

        if (payload.password) {
            data.password = await argon.hash(payload.password);
        }

        const updatedCreator = await this.prisma.creator.update({
            where: { id },
            data,
            select: {
                id: true,
                fullname: true,
                phone: true,
                email: true,
                status: true,
                created_at: true
            }
        });

        return {
            success: true,
            message: 'Creator updated successfully',
            data: updatedCreator
        };
    }

    async deleteCreator(id: number) {

        const exist = await this.prisma.creator.findUnique({
            where: { id }
        });

        if (!exist) {
            throw new BadRequestException('Creator not found');
        }

        await this.prisma.creator.delete({
            where: { id }
        });

        return {
            success: true,
            message: 'Creator deleted successfully'
        };
    }
}