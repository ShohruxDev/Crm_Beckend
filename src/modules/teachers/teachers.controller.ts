import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { TeachersService } from './teachers.service.js';
import { CreateTeacherDto } from './dto/create.teacher.dto.js';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation } from '@nestjs/swagger';
import { Gender, Roles } from '../../../generated/prisma/enums.js';
import { AuthGuard } from '../../common/guards/auth-guard.js';
import { RoleGuard } from '../../common/guards/role.guard.js';
import { RolesGuard } from '../../common/decorators/roles.js';
import type { Request } from 'express';
import {FileInterceptor} from "@nestjs/platform-express"
import {diskStorage} from "multer"
import { extname, join } from 'path';

@ApiBearerAuth()
@Controller('teachers')
export class TeachersController {
    constructor(private readonly teacherService : TeachersService){}
    
    @ApiOperation({
        summary:`${Roles.admin}, ${Roles.creator}}`
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.admin,Roles.creator)
    @Get()
    getAllTeacher(){
        return this.teacherService.getAllTeachers()
    }

    @ApiOperation({
        summary:`${Roles.admin}}`
    })
    @ApiConsumes("multipart/form-data")
    @ApiBody({
        schema:{
            type:"object",
            properties:{
                fullname:{type:"string",example:"ali"},
                phone:{type:"string",example:"998971234567"},
                email:{type:"string",example:"ali@gmail.com"},
                role:{type:"string", enum:Object.values(Roles)},
                birth_date:{type:"string",example:"2000-10-10"},
                gender:{type:"string", enum:Object.values(Gender)},
                password:{type:"string",example:"1234567"},
                photo:{type:"string", format:"binary"},
            }
        }
    })
    @UseGuards(AuthGuard,RoleGuard)
    @RolesGuard(Roles.admin)
    @Post()
    @UseInterceptors(FileInterceptor('photo', {
        storage:diskStorage({
            destination:join(process.cwd(),"src","uploads"),
            filename:(req,file,cb) => {
             const fileName = Date.now() + extname(file.originalname)
             cb(null,fileName)
            }
        })
    })) 
    createTeacher(
        @Req() req : Request,
        @Body() payload:CreateTeacherDto,
        @UploadedFile() file? : Express.Multer.File
        ){
        return this.teacherService.createTeacher(payload,req.user!,file?.filename)
    }


@Get(':id')
@UseGuards(AuthGuard, RoleGuard)
@RolesGuard(Roles.admin, Roles.creator)
@ApiOperation({ summary: 'Get teacher by ID' })
getTeacherById(
    @Param('id', ParseIntPipe) id: number
) {
    return this.teacherService.getTeacherById(id);
}

@Put(':id')
@UseGuards(AuthGuard, RoleGuard)
@RolesGuard(Roles.admin)
@ApiOperation({ summary: 'Update teacher' })
updateTeacher(
    @Param('id', ParseIntPipe) id: number,
    @Body() payload: CreateTeacherDto
) {
    return this.teacherService.updateTeacher(id, payload);
}

@Delete(':id')
@UseGuards(AuthGuard, RoleGuard)
@RolesGuard(Roles.admin)
@ApiOperation({ summary: 'Delete teacher' })
deleteTeacher(
    @Param('id', ParseIntPipe) id: number
) {
    return this.teacherService.deleteTeacher(id);
}

}
