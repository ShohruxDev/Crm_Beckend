import { ApiProperty } from "@nestjs/swagger"
import { IsPhoneNumber, IsString, MinLength } from "class-validator"

export class Logindto {
    @ApiProperty({example:"+998975661099"})
    @IsPhoneNumber("UZ")
    phone:string
 
    @ApiProperty({example:"benazir!99"})
    @IsString()
    @MinLength(6)
    password:string
}