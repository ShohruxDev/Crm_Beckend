import { IsDateString, IsString, IsNumber, IsEnum, IsArray, IsOptional } from "class-validator"
import { WeekDays } from "../../../../generated/prisma/enums.js"
import { ApiProperty } from "@nestjs/swagger"

export class CreateGroupDto{
    @ApiProperty()
    @IsString()
    name : string

    @ApiProperty()
    @IsNumber()
    course_id : number
    
    @ApiProperty()
    @IsNumber()
    room_id : number
    
    @ApiProperty({
        enum:WeekDays,
        isArray:true,
        example:['monday','tuesday','wednesday']
    })
    @IsArray()
    @IsEnum(WeekDays, {each:true})
    week_days : WeekDays[]
    
    @ApiProperty()
    @IsString()
    start_time : string
     
    @ApiProperty()
    @IsDateString()
    start_date : string
    

    @ApiProperty({
        example:[1,2,3],
        type:[Number],
        required:false,
    })
    @IsOptional()
    @IsArray()
    @IsNumber({}, {each:true})
    teacherIds?:number[]


    @ApiProperty({
        example:[1,2,3],
        type:[Number],
        required:false,
    })
    @IsOptional()
    @IsArray()
    @IsNumber({}, {each:true})
    studentIds?:number[]

}