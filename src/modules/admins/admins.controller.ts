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
    UploadedFile,
    UseGuards,
    UseInterceptors
} from '@nestjs/common';

import { AdminsService } from './admins.service.js';
import {
    ApiBearerAuth,
    ApiBody,
    ApiConsumes,
    ApiOperation
} from '@nestjs/swagger';

import { Gender, Roles } from '../../../generated/prisma/enums.js';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role.guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { CreateAdminDto } from './dto/create.admins.dto.js';
import type { Request } from 'express';

@ApiBearerAuth()
@Controller('admins')
export class AdminsController {
    constructor(private adminService: AdminsService) {}

    @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get()
    getAllAdmins() {
        return this.adminService.getAllAdmins();
    }

    @ApiOperation({ summary: 'Get admin by ID' })
@UseGuards(AuthGuard, RoleGuard)
@RolesGuard(Roles.creator, Roles.admin)
@Get(':id')
getAdminById(
    @Param('id', ParseIntPipe) id: number,
    @Req() req: Request
) {
    return this.adminService.getAdminById(
        id,
        req.user!
    );
}

    @ApiOperation({ summary: `${Roles.creator}` })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                fullname: { type: 'string', example: 'ali' },
                phone: { type: 'string', example: '998971234567' },
                email: { type: 'string', example: 'ali@gmail.com' },
                role: { type: 'string', enum: Object.values(Roles) },
                birth_date: { type: 'string', example: '2000-10-10' },
                gender: { type: 'string', enum: Object.values(Gender) },
                password: { type: 'string', example: '1234567' },
                photo: { type: 'string', format: 'binary' },
                branch_id: { type: 'number', example: 1 }
            }
        }
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator)
    @Post()
    @UseInterceptors(
        FileInterceptor('photo', {
            storage: diskStorage({
                destination: join(process.cwd(), 'src', 'uploads'),
                filename: (req, file, cb) => {
                    const fileName = Date.now() + extname(file.originalname);
                    cb(null, fileName);
                }
            })
        })
    )
    createTeacher(
        @Req() req: Request,
        @Body() payload: CreateAdminDto,
        @UploadedFile() file: Express.Multer.File
    ) {
        return this.adminService.createAdmin(
            payload,
            req.user!,
            file?.filename
        );
    }

    @ApiOperation({ summary: `${Roles.creator}, ${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator, Roles.admin)
    @Put(':id')
    updateAdmin(
        @Param('id', ParseIntPipe) id: number,
        @Body() payload: CreateAdminDto,
        @Req() req: Request
    ) {
        return this.adminService.updateAdmin(
            id,
            payload,
            req.user!
        );
    }

    @ApiOperation({ summary: `${Roles.creator}, ${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator, Roles.admin)
    @Delete(':id')
    deleteAdmin(
        @Param('id', ParseIntPipe) id: number,
        @Req() req: Request
    ) {
        return this.adminService.deleteAdmin(
            id,
            req.user!
        );
    }
}