
import { ApiProperty } from "@nestjs/swagger";
import {
    IsDecimal,
    IsNumber,
    IsOptional,
    IsString
} from "class-validator";

export class UpdateCourseDto {
    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    name?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    branch_id?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    duration_hourse?: number;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsNumber()
    duration_month?: number;

    @ApiProperty({ required: false, example: "1500000.00" })
    @IsOptional()
    @IsDecimal()
    price?: string;

    @ApiProperty({ required: false })
    @IsOptional()
    @IsString()
    description?: string;
}
