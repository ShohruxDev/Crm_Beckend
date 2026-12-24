
import { ApiProperty } from "@nestjs/swagger";
import { IsNumber, IsString } from "class-validator";

export class CreateRoomDto {
    @ApiProperty()
    @IsString()
    name: string;

    @ApiProperty({ example: 2 })
    @IsNumber()
    branch_id: number;

    @ApiProperty({ example: 20 })
    @IsNumber()
    capacity: number;
}
