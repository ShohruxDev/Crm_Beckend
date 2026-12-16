import { ApiProperty } from "@nestjs/swagger"
import { IsEmail, IsNumber, IsPhoneNumber, IsString, MinLength } from "class-validator"

export class CreateCreatorDto{
    @ApiProperty()
    @IsString()
    fullname : string

    @ApiProperty()
    @IsPhoneNumber("UZ")
    phone  : string  
    
    @ApiProperty()
    @IsEmail()
    email   :   string 
    
    @ApiProperty()
    @IsString()
    @MinLength(6)
    password :  string

    @ApiProperty()
    @IsNumber()
    center_id : number

    @ApiProperty()
    @IsNumber()
    otp : number
}

