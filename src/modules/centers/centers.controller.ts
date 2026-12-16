import { Body, Controller, Post } from '@nestjs/common';
import { CentersService } from './centers.service.js';
import { CreateCenterDto } from './dto/create.center.dto.js';

@Controller('centers')
export class CentersController {
    constructor(private readonly centerService : CentersService){}

    @Post()
    createCenter(@Body() payload : CreateCenterDto){
        this.centerService.createCenter(payload)
    }
}
