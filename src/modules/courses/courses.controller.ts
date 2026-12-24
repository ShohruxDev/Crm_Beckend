
import {
    Body,
    Controller,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Put,
    Delete,
    Req,
    UseGuards
} from '@nestjs/common';

import { CoursesService } from './courses.service.js';
import { CreateCourseDto } from './dto/create.dto.js';
import { UpdateCourseDto } from './dto/update.dto.js';

import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role.guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';

import { Roles } from '../../../generated/prisma/enums.js';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import type { Request } from 'express';

@ApiBearerAuth()
@Controller('courses')
export class CoursesController {
    constructor(private readonly courseService: CoursesService) {}

    @ApiOperation({
        summary: `${Roles.admin} and ${Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get()
    getAll(@Req() req: Request) {
        return this.courseService.getAll(req.user!);
    }

    @ApiOperation({
        summary: `${Roles.admin} and ${Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get(':branchId')
    getCourses(
        @Param('branchId', ParseIntPipe) id: number,
        @Req() req: Request
    ) {
        return this.courseService.getCourses(id, req.user!);
    }

    @ApiOperation({
        summary: `${Roles.admin} and ${Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Post()
    creteCourse(
        @Body() payload: CreateCourseDto,
        @Req() req: Request
    ) {
        return this.courseService.creteCourse(payload, req.user!);
    }

    @ApiOperation({
        summary: `${Roles.admin} and ${Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Put(':id')
    updateCourse(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload: UpdateCourseDto,
        @Req() req: Request
    ) {
        return this.courseService.updateCourse(id, payload, req.user!);
    }

    @ApiOperation({
        summary: `${Roles.admin} and ${Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Delete(':id')
    deleteCourse(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: Request
    ) {
        return this.courseService.deleteCourse(id, req.user!);
    }
}
