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

import { BranchesService } from './branches.service.js';
import { createBranchdto } from './dto/create.dto.js';
import { UpdateBranchDto } from './dto/update.branch.dto.js';

import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles } from '../../../generated/prisma/enums.js';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role.guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';

import type { Request } from 'express';

@ApiTags('Branches')
@ApiBearerAuth()
@Controller('branches')
@UseGuards(AuthGuard, RoleGuard)
@RolesGuard(Roles.creator, Roles.admin)
export class BranchesController {
    constructor(private readonly branchService: BranchesService) {}

    @ApiOperation({ summary: 'Get my branches' })
    @Get('my')
    getMyBranches(@Req() req: Request) {
        return this.branchService.getMyBranches(req.user!);
    }

    @ApiOperation({ summary: 'Get branch by ID' })
    @Get(':id')
    getBranchById(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: Request
    ) {
        return this.branchService.getBranchById(id, req.user!);
    }

    @ApiOperation({ summary: 'Create branch' })
    @Post()
    createBranch(
        @Body() payload: createBranchdto,
        @Req() req: Request
    ) {
        return this.branchService.createBranch(payload, req.user!);
    }

    @ApiOperation({ summary: 'Update branch' })
    @Put(':id')
    updateBranch(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload: UpdateBranchDto,
        @Req() req: Request
    ) {
        return this.branchService.updateBranch(id, payload, req.user!);
    }

    @ApiOperation({ summary: 'Delete branch' })
    @Delete(':id')
    deleteBranch(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: Request
    ) {
        return this.branchService.deleteBranch(id, req.user!);
    }
}