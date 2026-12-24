import { ApiProperty } from "@nestjs/swagger"
import { IsPhoneNumber, IsString, MinLength } from "class-validator"

export class createBranchdto{
    @ApiProperty()
    @IsString()
    @MinLength(3)
    name:string

    @ApiProperty()
    @IsPhoneNumber("UZ")
    phone:string

    @ApiProperty()
    @IsString()
    adress:string

    @ApiProperty()
    center_id:number
}