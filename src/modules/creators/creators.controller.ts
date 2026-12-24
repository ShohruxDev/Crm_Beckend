import {
    Body,
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Param,
    ParseIntPipe,
    UseGuards
} from '@nestjs/common';

import { CreatorsService } from './creators.service.js';
import { CreateCreatorDto } from './dto/create.creator.dto.js';
import { UpdateCreatorDto } from './dto/update.creator.dto.js';

import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { Roles } from '../../../generated/prisma/enums.js';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role.guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';

@ApiTags('Creators')
@ApiBearerAuth()
@Controller('creators')
@UseGuards(AuthGuard, RoleGuard)
@RolesGuard(Roles.superadmin)
export class CreatorsController {

    constructor(
        private readonly creatorService: CreatorsService
    ) {}

    @ApiOperation({ summary: 'Get all creators - superadmin' })
    @Get()
    getCreators() {
        return this.creatorService.getAllCreators();
    }

    @ApiOperation({ summary: 'Create creator - superadmin' })
    @Post()
    createCreator(@Body() payload: CreateCreatorDto) {
        return this.creatorService.createCreator(payload);
    }

    @ApiOperation({ summary: 'Update creator - superadmin' })
    @Put(':id')
    updateCreator(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload: UpdateCreatorDto
    ) {
        return this.creatorService.updateCreator(id, payload);
    }

    @ApiOperation({ summary: 'Delete creator - superadmin' })
    @Delete(':id')
    deleteCreator(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.creatorService.deleteCreator(id);
    }
}