import { PartialType } from '@nestjs/swagger';
import { createBranchdto } from './create.dto.js';

export class UpdateBranchDto extends PartialType(createBranchdto) {}