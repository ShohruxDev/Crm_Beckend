
import {
    ConflictException,
    Injectable,
    NotFoundException
} from '@nestjs/common';

import { CreateCenterDto } from './dto/create.center.dto.js';
import { PrismaService } from '../../core/database/prisma.service.js';

@Injectable()
export class CentersService {
    constructor(private prisma: PrismaService) {}

    async getAllCenter() {
        const centers = await this.prisma.center.findMany();

        return {
            success: true,
            data: centers
        };
    }

    async createCenter(payload: CreateCenterDto) {
        const existCenter = await this.prisma.center.findFirst({
            where: {
                name: payload.name
            }
        });

        if (existCenter) {
            throw new ConflictException('Center name already exists');
        }

        await this.prisma.center.create({
            data: payload
        });

        return {
            success: true,
            message: 'Center created!'
        };
    }

    async updateCenter(id: number, payload: CreateCenterDto) {
        const existCenter = await this.prisma.center.findUnique({
            where: {
                id
            }
        });

        if (!existCenter) {
            throw new NotFoundException('Center not found');
        }

        const duplicateCenter = await this.prisma.center.findFirst({
            where: {
                name: payload.name,
                NOT: {
                    id
                }
            }
        });

        if (duplicateCenter) {
            throw new ConflictException('Center name already exists');
        }

        await this.prisma.center.update({
            where: {
                id
            },
            data: payload
        });

        return {
            success: true,
            message: 'Center updated!'
        };
    }

    async deleteCenter(id: number) {
        const existCenter = await this.prisma.center.findUnique({
            where: {
                id
            }
        });

        if (!existCenter) {
            throw new NotFoundException('Center not found');
        }

        await this.prisma.center.delete({
            where: {
                id
            }
        });

        return {
            success: true,
            message: 'Center deleted!'
        };
    }
}
