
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
  
  import {
    ApiBearerAuth,
    ApiOperation,
    ApiTags
  } from '@nestjs/swagger';
  
  import { GroupsService } from './groups.service.js';
  import { CreateGroupDto } from './dto/create.groups.dto.js';
  import { UpdateGroupDto } from './dto/update.groups.dto.js';
  
  import { Roles } from '../../../generated/prisma/enums.js';
  
  import { AuthGuard } from '../../common/guards/auth-guard.js';
  import { RoleGuard } from '../../common/guards/role.guard.js';
  import { RolesGuard } from '../../common/decorators/roles.js';
  
  import type { Request } from 'express';
  
  @ApiTags('Groups')
  @ApiBearerAuth()
  @Controller('groups')
  @UseGuards(AuthGuard, RoleGuard)
  export class GroupsController {
    constructor(
      private readonly groupService: GroupsService
    ) {}
  
    @Post()
    @RolesGuard(Roles.admin)
    @ApiOperation({
      summary: 'Create new group'
    })
    createGroup(
      @Body() payload: CreateGroupDto,
      @Req() req: Request
    ) {
      return this.groupService.createGroup(
        payload,
        req.user!
      );
    }
  
    @Get()
    @RolesGuard(Roles.admin)
    @ApiOperation({
      summary: 'Get all groups'
    })
    findAll(
      @Req() req: Request
    ) {
      return this.groupService.findAll(
        req.user!
      );
    }
  
    @Get(':id')
    @RolesGuard(Roles.admin)
    @ApiOperation({
      summary: 'Get group by ID'
    })
    findOne(
      @Param('id', ParseIntPipe) id: number,
      @Req() req: Request
    ) {
      return this.groupService.findOne(
        id,
        req.user!
      );
    }
  
    @Put(':id')
    @RolesGuard(Roles.admin)
    @ApiOperation({
      summary: 'Update group'
    })
    updateGroup(
      @Param('id', ParseIntPipe) id: number,
      @Body() payload: UpdateGroupDto,
      @Req() req: Request
    ) {
      return this.groupService.updateGroup(
        id,
        payload,
        req.user!
      );
    }
  
    @Delete(':id')
    @RolesGuard(Roles.admin)
    @ApiOperation({
      summary: 'Delete group'
    })
    deleteGroup(
      @Param('id', ParseIntPipe) id: number,
      @Req() req: Request
    ) {
      return this.groupService.deleteGroup(
        id,
        req.user!
      );
    }
  }
  