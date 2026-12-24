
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

import { CentersService } from './centers.service.js';
import { CreateCenterDto } from './dto/create.center.dto.js';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role.guard.js';
import { Roles } from '../../../generated/prisma/enums.js';
import { RolesGuard } from '../../common/decorators/roles.js';

@ApiBearerAuth()
@Controller('centers')
export class CentersController {
    constructor(private readonly centerService: CentersService) {}

    @ApiOperation({
        summary: `${Roles.superadmin}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Get('all')
    getAllCenter() {
        return this.centerService.getAllCenter();
    }

    @ApiOperation({
        summary: `${Roles.superadmin}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Post()
    createCenter(@Body() payload: CreateCenterDto) {
        return this.centerService.createCenter(payload);
    }

    @ApiOperation({
        summary: `${Roles.superadmin}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Put(':id')
    updateCenter(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload: CreateCenterDto
    ) {
        return this.centerService.updateCenter(id, payload);
    }

    @ApiOperation({
        summary: `${Roles.superadmin}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Delete(':id')
    deleteCenter(
        @Param('id', ParseIntPipe) id: number
    ) {
        return this.centerService.deleteCenter(id);
    }
}
