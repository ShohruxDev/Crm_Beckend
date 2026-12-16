import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service.js';
import { CreateCreatorDto } from './dto/create.creator.dto.js';

@Injectable()
export class CreatorsService {
    constructor(private prisma : PrismaService){}

    async createCreator(payload : CreateCreatorDto){
     
    }
}
