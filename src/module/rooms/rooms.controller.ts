
import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    ParseIntPipe,
    Post,
    Put,
    Req,
    UseGuards
} from '@nestjs/common';

import { Request } from 'express';
import { RoomsService } from './rooms.service.js';
import { CreateRoomDto } from './dto/dto.js';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role.guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';
import { Roles } from '../../../generated/prisma/enums.js';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { UpdateRoomDto } from './dto/update.dto.js';

interface AuthRequest extends Request {
    user: {
        id: number;
        branch_id: number;
        center_id: number;
        role: Roles;
    };
}

@ApiBearerAuth()
@Controller('rooms')
export class RoomsController {
    constructor(private readonly roomsService: RoomsService) {}

    @ApiOperation({
        summary: `${Roles.admin}, ${Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get(':branchId')
    getRooms(
        @Param('branchId', ParseIntPipe) id: number,
        @Req() req: AuthRequest
    ) {
        return this.roomsService.getRooms(id, req.user);
    }


    @ApiOperation({
        summary: `${Roles.admin}, ${Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get()
    getAll(@Req() req: AuthRequest) {
        return this.roomsService.getAll(req.user);
    }

    @ApiOperation({
        summary: `${Roles.admin}, ${Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Put(':id')
    updateRoom(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload: UpdateRoomDto,
        @Req() req: AuthRequest
    ) {
        return this.roomsService.updateRoom(id, payload, req.user);
    }

    @ApiOperation({
        summary: `${Roles.admin}, ${Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Delete(':id')
    deleteRoom(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: AuthRequest
    ) {
        return this.roomsService.deleteRoom(id, req.user);
    }


    @ApiOperation({
        summary: `${Roles.admin}, ${Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Post()
    createRoom(
        @Req() req: AuthRequest,
        @Body() payload: CreateRoomDto
    ) {
        return this.roomsService.createRoom(payload, req.user);
    }
}
