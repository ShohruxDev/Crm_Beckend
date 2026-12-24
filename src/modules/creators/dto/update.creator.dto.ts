import { PartialType, OmitType } from '@nestjs/swagger';
import { CreateCreatorDto } from './create.creator.dto.js';

export class UpdateCreatorDto extends PartialType(
    OmitType(CreateCreatorDto, ['otp'] as const)
) {}