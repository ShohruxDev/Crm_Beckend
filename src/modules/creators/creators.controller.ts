import { Body, Controller, Post } from '@nestjs/common';
import { CreatorsService } from './creators.service.js';
import { CreateCreatorDto } from './dto/create.creator.dto.js';

@Controller('creators')
export class CreatorsController {
    constructor(private readonly creatorService : CreatorsService){}

    @Post()
    createCreator(@Body() payload : CreateCreatorDto){
        this.creatorService.createCreator(payload)
    }
}
