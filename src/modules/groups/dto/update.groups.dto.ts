
import { PartialType } from '@nestjs/swagger';
import { CreateGroupDto } from './create.groups.dto.js';

export class UpdateGroupDto extends PartialType(CreateGroupDto) {}
