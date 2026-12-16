import { ConflictException, Injectable } from '@nestjs/common';
import { CreateCenterDto } from './dto/create.center.dto.js';
import { PrismaService } from '../../core/database/prisma.service.js';
@Injectable()
export class CentersService {
    constructor(private prisma : PrismaService){}

    async createCenter(payload : CreateCenterDto){
        let existCenter = await this.prisma.center.findFirst({
            where:{
                name:payload.name
            }
        })
        if (existCenter) {
            throw new ConflictException("Center name already exist")
        }
        await this.prisma.center.create({
            data:payload
        })

        return {
            success : true,
            message : "Center created!"
        }
    }
}
