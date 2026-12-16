import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateCreatorDto } from './dto/create.creator.dto.js';
import { RedisService } from '../../common/redis/redis.service.js';
import argon from "argon2"
@Injectable()
export class CreatorsService {
    constructor(private prisma : PrismaService,
        private redisService : RedisService
        ){}

    async createCreator(payload : CreateCreatorDto){
        const existOtp = await this.redisService.get(payload.email);

        if (!existOtp || existOtp !== String(payload.otp)) {
            throw new BadRequestException('OTP code is wrong');
        }
       const hashPassword = await argon.hash(payload.password)
        await this.prisma.creator.create({
            data:{
                fullname:payload.fullname,
                phone:payload.phone,
                email:payload.email,
                password:hashPassword,
                center_id:payload.center_id
            }
        })
        this.redisService.del(payload.email)
        return {
            success : true,
            mesage : "User Created"
        }
    }
}
